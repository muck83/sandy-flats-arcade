/* Sandy Flats world: the people and the animals.
     WORLD_CAST.avatar(code, { tier })         -> Promise<{ group, look, pose(t, s), dress(code), dispose(), tris }>
     WORLD_CAST.companion(pet, mood, { tier }) -> Promise<{ group, name, fly, hover, free, pose(t, s), sweep, dispose(), tris }>
   A student's body, clothes and face come from their own 2D drawing (SFA_AVATAR.svg with parts): the drawing is laid over a round
   body, and everything on it is rounded out by world/puff.js or modelled in world/hats.js. Companions are sculpted in a worker and
   kept in the browser, or rounded out from their picture. s: { go 0..1 walking, joy 0..1, wave, up 0..1, air 0..1 flying, hop }. */
(root => {
'use strict';
const T = root.THREE, K = root.WORLD_LOOK, A = () => root.SFA_AVATAR, U = K.U, VER = 1;
T.ColorManagement.legacyMode = false;
const TIERS = { high: { seg: 52, rows: 28, cell: 1.9, px: 3.4, most: 12000, pet: 14000, lathe: 32, limbs: 1700, collar: 1152 }, mid: { seg: 36, rows: 18, cell: 2.5, px: 2.4, most: 7000, pet: 8000, lathe: 20, limbs: 950, collar: 480 }, low: { seg: 20, rows: 11, cell: 3.6, px: 1.6, most: 3500, pet: 4000, lathe: 11, limbs: 520, collar: 192 } };
const V3 = (x, y, z) => new T.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, pair = f => [f(-1), f(1)], ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const phys = (tier, o) => tier === 'low' ? new T.MeshLambertMaterial(pick(o, ['color', 'map', 'vertexColors', 'alphaTest', 'side', 'transparent', 'opacity', 'emissive', 'emissiveIntensity'])) : tier === 'mid' ? new T.MeshStandardMaterial(pick(o, ['color', 'map', 'vertexColors', 'alphaTest', 'side', 'transparent', 'opacity', 'emissive', 'emissiveIntensity', 'roughness', 'metalness', 'bumpMap', 'bumpScale'])) : new T.MeshPhysicalMaterial(o);
const pick = (o, ks) => { const q = {}; ks.forEach(k => { if (o[k] != null) q[k] = o[k]; }); return q; };
const shadowy = m => { m.castShadow = m.receiveShadow = true; return m; };

/* ---------- putting many small shapes into one mesh ---------- */
function bag() {
  const pos = [], nor = [], col = [], uv = [], idx = []; const c = new T.Color();
  return { pos, uv, idx, nor,
    add(geo, colour, at, rot, scl) {
      const m = new T.Matrix4().compose(V3(...(at || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), V3(...(scl || [1, 1, 1]))), g = geo.index ? geo : geo, n = pos.length / 3, P = g.attributes.position, N = g.attributes.normal, nm = new T.Matrix3().getNormalMatrix(m), v = V3(), own = g.userData.col;
      c.set(colour || '#fff');
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); if (own) col.push(own[i * 3], own[i * 3 + 1], own[i * 3 + 2]); else col.push(c.r, c.g, c.b); }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + n); else for (let i = 0; i < P.count; i++) idx.push(i + n);
    },
    geo(filter) { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); if (col.length) { if (filter) for (let i = 0; i < col.length; i += 3) { c.setRGB(col[i], col[i + 1], col[i + 2]); filter(c); col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; } G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); } if (uv.length) G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(idx); return G; } };
}
// the kit that world/hats.js builds with
function kit(tier) {
  const B = bag(), seg = TIERS[tier].lathe, few = tier === 'low'; let glow = false, metal = false; const todo = [];
  const own = (g, c, f) => { const P = g.attributes.position, q = [], a = new T.Color(c), b = new T.Color(); for (let i = 0; i < P.count; i++) { const s = f(P.getY(i)); if (s) b.set(s); const d = s ? b : a; q.push(d.r, d.g, d.b); } g.userData.col = q; };
  const put = (g, c, at, rot, scl, o) => { if (o && o.glow) glow = true; if (o && o.metal) metal = true; todo.push([g, c, at, rot, scl]); return g; };
  return {
    lathe(q, c, o = {}) { const g = new T.LatheGeometry(q.map(p => new T.Vector2(p[0], p[1])), o.at ? 8 : seg); if (o.rib && !few) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), k = 1 + o.amp * Math.cos(Math.atan2(x, z) * o.rib) / Math.max(.1, r); P.setX(i, x * k); P.setZ(i, z * k); } if (o.rib < seg / 2) g.computeVertexNormals(); } if (o.stripe) own(g, c, o.stripe); return put(g, c, o.at, null, null, o); },
    ball(r, c, at, scl, fuzz) { const g = new T.SphereGeometry(r, few ? 8 : fuzz ? 18 : 12, few ? 6 : fuzz ? 14 : 9); if (fuzz) { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const h = fuzz * Math.sin(P.getX(i) * 160) * Math.sin(P.getY(i) * 170 + 1) * Math.sin(P.getZ(i) * 150 + 2); P.setXYZ(i, P.getX(i) + N.getX(i) * h, P.getY(i) + N.getY(i) * h, P.getZ(i) + N.getZ(i) * h); } g.computeVertexNormals(); } return put(g, c, at, null, scl); },
    tube(p, r, c) { if (few && r < .006) return null; return put(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V3(...q))), few ? 6 : 14, r, few ? 4 : 6), c); },
    ring(R, r, c, y, o) { return put(new T.TorusGeometry(R, r, few ? 5 : 10, seg), c, [0, y, 0], [Math.PI / 2, 0, 0], null, o); },
    box(s, c, at, ry) { return put(new T.BoxGeometry(...s), c, at, [0, ry || 0, 0]); },
    cone(r, h, c, at, ry, o) { return put(new T.ConeGeometry(r, h, 4).toNonIndexed(), c, at, [0, ry + Math.PI / 4, 0], [.75, 1, .75], o); },
    star(r, c, at) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * .45 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }); return put(g, c, at, [-.35, Math.atan2(at[0], at[2]), 0]); },
    // a cap's peak: a curved tongue reaching len out from radius r
    peak(r, len, c, dir, y) { const g = new T.PlaneGeometry(1, 1, few ? 6 : 16, few ? 2 : 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) * 2, v = P.getY(i) + .5, a = u * 1.12, R = r * .98 + len * v * Math.pow(Math.max(0, 1 - u * u), .42); P.setXYZ(i, Math.sin(a) * mix(R, r * 1.06 + len * v * .35, .35), y - .05 * v - .06 * u * u * (.35 + v), Math.cos(a) * R * dir); } g.computeVertexNormals(); const h = g.clone(); h.translate(0, -.012, 0); const ix = h.index; for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, t); } h.computeVertexNormals(); put(dir > 0 ? g : h, c); return put(dir > 0 ? h : g, c); },
    done(at, filter) { todo.forEach(q => B.add(...q)); const G = B.geo(filter); G.scale(at.k, at.k, at.k * .94); G.rotateX(at.tilt || 0); G.translate(0, at.y, at.z || 0); return { geo: G, glow, metal }; }
  };
}
// the same colour change the 2D dye uses, for a modelled hat
function dyeing(m) { if (!m) return null; const k = String(m).trim().split(/[\s,]+/).map(Number); return c => { c.convertLinearToSRGB(); const r = c.r, g = c.g, b = c.b, f = i => Math.max(0, Math.min(1, k[i] * r + k[i + 1] * g + k[i + 2] * b + k[i + 4])); c.setRGB(f(0), f(5), f(10)); c.convertSRGBToLinear(); }; }

/* ---------- drawing the parts ---------- */
const VB = [-20, -24, 160, 184];
function picture(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('a drawing would not load')); i.src = src; }); }
// every part drawn once, side by side in one sheet: [canvas of each part], px points to a unit
async function sheets(defs, parts, px) {
  const n = parts.length, across = Math.max(1, Math.min(6, Math.floor(4000 / (VB[2] * px)))), rows = Math.ceil(n / across), W = VB[2] * px, H = VB[3] * px;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${across * W}" height="${rows * H}" viewBox="0 0 ${across * VB[2]} ${rows * VB[3]}"><defs>${defs}</defs>${parts.map((q, i) => `<svg x="${i % across * VB[2]}" y="${Math.floor(i / across) * VB[3]}" width="${VB[2]}" height="${VB[3]}" viewBox="${VB.join(' ')}" overflow="hidden">${q}</svg>`).join('')}</svg>`;
  const img = await picture('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s));
  return parts.map((q, i) => { const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, i % across * W, Math.floor(i / across) * H, W, H, 0, 0, c.width, c.height); return c; });
}
function maskOf(cv, px, below) {
  const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1; const lim = below ? (below - VB[1]) * px : h;
  for (let y = 0; y < Math.min(h, lim); y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const p = Math.ceil(px * 1.6) + 2; x0 -= p; y0 -= p; x1 += p; y1 += p;
  const W = x1 - x0 + 1, H = y1 - y0 + 1, a = new Uint8Array(W * H); let r = 0, g = 0, b = 0, n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = ((y + y0) * w + x + x0) * 4; if (x + x0 < 0 || x + x0 >= w || y + y0 < 0 || y + y0 >= h) continue; a[y * W + x] = y + y0 < lim ? Math.min(255, d[k + 3] * 1.6) : 0; if (d[k + 3] > 200) { r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; } }
  return { area: n / px / px, w: W, h: H, sc: px, x0: x0 / px + VB[0], y0: y0 / px + VB[1], a, px0: x0, py0: y0, rgb: n ? [r / n, g / n, b / n] : [136, 136, 136], mean: n ? `rgb(${r / n | 0},${g / n | 0},${b / n | 0})` : '#888' };
}
// shelves of pictures in one square texture
function atlas(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); let x = 0, y = 0, row = 0;
  return { c, g, place(w, h) { w += 6; h += 6; if (x + w > size) { x = 0; y += row; row = 0; } if (y + h > size || w > size) return null; const r = [x + 3, y + 3]; x += w; row = Math.max(row, h); return r; },
    // colour spreads a little past a picture's edge, so the edge never shows dark
    draw(cv, sx, sy, w, h, at, under) { g.save(); g.beginPath(); g.rect(at[0] - 3, at[1] - 3, w + 6, h + 6); g.clip(); g.drawImage(cv, sx, sy, w, h, at[0], at[1], w, h); g.globalCompositeOperation = 'destination-over'; if (under) { g.fillStyle = under; g.fillRect(at[0] - 3, at[1] - 3, w + 6, h + 6); } g.restore(); } };
}
const bleed = (cv, m) => { const c = document.createElement('canvas'); c.width = m.w; c.height = m.h; const g = c.getContext('2d'); g.drawImage(cv, -m.px0, -m.py0); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = .34; for (const r of [1, 2.5, 4]) for (let i = 0; i < 8; i++) g.drawImage(cv, -m.px0 + Math.round(Math.cos(i * .785) * r), -m.py0 + Math.round(Math.sin(i * .785) * r));
  const I = g.getImageData(0, 0, m.w, m.h), d = I.data; for (let i = 0; i < m.a.length; i++) if (m.a[i] < 128) { if (d[i * 4 + 3] > 24) d[i * 4 + 3] = 255; else { d[i * 4] = m.rgb[0]; d[i * 4 + 1] = m.rgb[1]; d[i * 4 + 2] = m.rgb[2]; d[i * 4 + 3] = 255; } } g.putImageData(I, 0, 0); return c; };

/* ---------- a student ---------- */
async function person(code, tier, small = 1, coarse = 1) {
  const P = A().svg(code, { parts: 1, still: 1 }), Q = TIERS[tier], O = K.outline(P.body), skin = K.skin(O), px = Q.px * small, list = K.plan(P);
  const cheeks = P.fierce ? '' : [33, 87].map((x, i) => `<ellipse cx="${P.cute ? (i ? 93 : 27) : x}" cy="${P.cute ? 100 : 98}" rx="${P.cute ? 11 : 8.5}" ry="${P.cute ? 8 : 6}" fill="#FF5C93" opacity=".38"/>`).join('');
  const under = `<rect x="-20" y="-24" width="160" height="184" fill="${P.fill}"/>` + (P.fx || ''), clothes = (P.fit || '').replace(/<path d="M6 102 Q60 138 114 102" fill="none" stroke="#141428" stroke-width="3"\/>/, '').replace(/clip-path="url\(#[^)]*c\)"/, '');
  const front = under + clothes + cheeks + (P.look.f === 15 ? P.paint : ''), back = under + clothes, solids = list.filter(q => q.mode !== 'made');
  const cs = await sheets(P.defs, [front, back].concat(solids.map(q => q.s)), px), size = tier === 'high' ? 1024 : 1024, at = atlas(size), B = bag(), E = bag(), side = [];
  const box = [VB[0] + 22, O.y0 - 2, 116, O.y1 - O.y0 + 6], bw = Math.round(box[2] * px), bh = Math.round(box[3] * px);
  // the body: rings that follow the drawing's outline, the drawing laid on the front and the back
  const F = at.place(bw, bh), R = at.place(bw, bh); at.draw(cs[0], (box[0] - VB[0]) * px, (box[1] - VB[1]) * px, bw, bh, F); at.draw(cs[1], (box[0] - VB[0]) * px, (box[1] - VB[1]) * px, bw, bh, R);
  const rows = Q.rows, seg = Q.seg, H = O.y1 - O.y0;
  for (let h = 0; h < 2; h++) {
    const s0 = B.pos.length / 3, half = seg / 2, r0 = h ? R : F;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= half; i++) {
      const k = (1 - Math.cos(j / rows * Math.PI)) / 2, y = O.y0 + H * k, w = O.at(y), a = (i / half - .5) * Math.PI + h * Math.PI, x = 60 + w * Math.sin(a), z = K.DEPTH * w * Math.cos(a);
      const e = .8, dw = (O.at(Math.min(O.y1, y + e)) - O.at(Math.max(O.y0, y - e))) / (Math.min(O.y1, y + e) - Math.max(O.y0, y - e)), n = V3(Math.sin(a) * K.DEPTH, j === 0 ? 9 : j === rows ? -9 : dw * K.DEPTH, Math.cos(a)).normalize();
      B.pos.push(K.x(x), K.y(y), z * U); B.nor.push(n.x, n.y, n.z); const ux = 60 + (x - 60) * .975, uy = Math.max(box[1] + 1.5, Math.min(box[1] + box[3] - 1.5, y));
      B.uv.push((r0[0] + (ux - box[0]) * px) / size, 1 - (r0[1] + (uy - box[1]) * px) / size);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < half; i++) { const a = s0 + j * (half + 1) + i, b = a + 1, c = a + half + 1, d = c + 1; if (j) B.idx.push(a, c, b); if (j < rows - 1) B.idx.push(b, c, d); }
  }
  // everything on it
  let full = false; const hands = {};
  const make = (q, i, cell) => {
    const cv = cs[i + 2], m = masks[i]; if (!m) return; const s = root.WORLD_PUFF.solid(m, { mode: q.mode, z: q.z, r: q.r, th: q.th, front: q.front, fill: q.fill, open: q.open, flat: q.flat, skin, cell, depth: K.DEPTH });
    const pic = bleed(cv, m), r1 = at.place(m.w, m.h); if (!r1) { full = true; return; } at.draw(pic, 0, 0, m.w, m.h, r1);
    let r2 = r1; if (s.filled) { r2 = at.place(m.w, m.h); if (!r2) { full = true; return; } at.draw(pic, 0, 0, m.w, m.h, r2, m.mean); }
    const D = q.eyes ? E : B, n0 = D.pos.length / 3, n = s.side.length, P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3);
    for (let v = 0; v < n; v++) { P3[v * 3] = K.x(s.pos[v * 3]); P3[v * 3 + 1] = K.y(s.pos[v * 3 + 1]); P3[v * 3 + 2] = s.pos[v * 3 + 2] * U; }
    const a = V3(), b = V3(), c = V3(); for (let f = 0; f < s.idx.length; f += 3) { const [i0, i1, i2] = [s.idx[f], s.idx[f + 1], s.idx[f + 2]]; a.fromArray(P3, i0 * 3); b.fromArray(P3, i1 * 3).sub(a); c.fromArray(P3, i2 * 3).sub(a); b.cross(c); [i0, i1, i2].forEach(k => { N3[k * 3] += b.x; N3[k * 3 + 1] += b.y; N3[k * 3 + 2] += b.z; }); }
    // the front and the back share their light where they meet
    const seam = new Map(); for (let v = 0; v < n; v++) { const k = Math.round(P3[v * 3] * 2e3) + ',' + Math.round(P3[v * 3 + 1] * 2e3) + ',' + Math.round(P3[v * 3 + 2] * 2e2); if (seam.has(k)) { const w = seam.get(k); for (let e = 0; e < 3; e++) N3[w * 3 + e] = N3[v * 3 + e] = N3[w * 3 + e] + N3[v * 3 + e]; } else seam.set(k, v); }
    for (let v = 0; v < n; v++) { let l = Math.hypot(N3[v * 3], N3[v * 3 + 1], N3[v * 3 + 2]); if (l < 1e-7) { N3[v * 3] = P3[v * 3] - K.x(m.x0 + m.w / px / 2); N3[v * 3 + 1] = P3[v * 3 + 1] - K.y(m.y0 + m.h / px / 2) + .001; N3[v * 3 + 2] = 0; l = Math.hypot(N3[v * 3], N3[v * 3 + 1]); } const r = s.side[v] < 0 ? r2 : r1; D.pos.push(P3[v * 3], P3[v * 3 + 1], P3[v * 3 + 2]); D.nor.push(N3[v * 3] / l, N3[v * 3 + 1] / l, N3[v * 3 + 2] / l); D.uv.push((r[0] + (s.uv[v * 2] - m.x0) * px) / size, 1 - (r[1] + (s.uv[v * 2 + 1] - m.y0) * px) / size); }
    s.idx.forEach(k => D.idx.push(k + n0)); if (q.hand) hands[q.hand] = 1; if (/^extra/.test(q.key) && q.mode === 'pillow' && q.z > 40) hands.l = hands.r = 1;
  };
  const hat = list.find(q => q.mode === 'made'); let made = null, hatGeo = null;
  if (hat) { const k = kit(tier), y = 46; root.WORLD_HATS[hat.hat](k); hatGeo = k.done({ y: K.y(y), k: O.at(y) * U / .3, tilt: hat.hat === 10 ? 0 : -.07 }, dyeing(P.dyeHat)); }
  // the squares are as fine as the number of triangles left over allows
  const masks = solids.map((q, i) => maskOf(cs[i + 2], px, q.below)), left = (Q.most - B.idx.length / 3 - Q.limbs - (hatGeo ? hatGeo.geo.index.count / 3 : 0) - (P.look.o ? Q.collar : 0)) * .76;
  const need = c => solids.reduce((n, q, i) => { const m = masks[i]; if (!m) return n; const k = q.eyes ? c * .8 : c, per = q.mode === 'relief' ? 2 : 4; return n + per * (m.area / k / k + 1.7 * 4 * Math.sqrt(m.area) / k); }, 0);
  let cell = Q.cell; while (need(cell) > left && cell < 14) cell *= 1.06; cell *= coarse; solids.forEach((q, i) => make(q, i, q.eyes ? cell * .8 : cell));
  if (full && small > .3) return person(code, tier, small * .82, coarse);   // too much to fit on the sheet: draw it all a little smaller
  const tex = new T.CanvasTexture(at.c); tex.encoding = T.sRGBEncoding; tex.anisotropy = tier === 'high' ? 8 : 2;
  const ghost = P.ghost, mat = phys(tier, { map: tex, alphaTest: .5, side: T.DoubleSide, roughness: .5, clearcoat: .3, clearcoatRoughness: .4, sheen: .2, sheenRoughness: .6, sheenColor: new T.Color('#ffdcb8') }), shiny = phys(tier, { map: tex, alphaTest: .5, side: T.DoubleSide, roughness: .16, clearcoat: 1, clearcoatRoughness: .06 });
  if (ghost) { mat.transparent = true; mat.opacity = .86; }
  if (P.fierce) { shiny.emissive = new T.Color('#fff'); shiny.emissiveMap = tex; shiny.emissiveIntensity = .22; }
  const group = new T.Group(), hip = new T.Group(), bod = new T.Group(), eyes = new T.Group(); group.add(hip); hip.add(bod); if (P.cute) hip.scale.set(1.06, .92, 1.06);
  const bm = shadowy(new T.Mesh(B.geo(), mat)); bod.add(bm); const ey = E.pos.length ? E.geo() : null; let eyeY = 0;
  if (ey) { ey.computeBoundingBox(); eyeY = (ey.boundingBox.min.y + ey.boundingBox.max.y) / 2; ey.translate(0, -eyeY, 0); const m = new T.Mesh(ey, shiny); eyes.position.y = eyeY; eyes.add(m); bod.add(eyes); }
  const plain = phys(tier, { vertexColors: true, roughness: .5, clearcoat: .35, clearcoatRoughness: .35 }), limbs = [];
  const lat = tier === 'low' ? 7 : tier === 'mid' ? 10 : 16, sph = new T.SphereGeometry(1, lat, Math.ceil(lat * .7)), limb = (at, f) => { const b = bag(), g = new T.Group(); f(b, at); g.position.set(...at); g.add(shadowy(new T.Mesh(b.geo(), plain))); limbs.push(g); bod.add(g); return g; }, sh = O.at(101) * U, armC = P.armb, sleeved = armC !== P.base;
  const arms = pair(s => limb([s * (sh - .035), .67, .02], b => { b.add(new T.CapsuleGeometry(P.fierce ? .098 : P.cute ? .088 : .084, P.cute ? .1 : .2, tier === 'low' ? 2 : 4, lat), armC, [s * .062, -.13, .02], [0, 0, s * .2]); b.add(sph, P.base, [s * .092, P.cute ? -.235 : -.275, .045], null, [.083, .083, .083]); if (sleeved) b.add(new T.TorusGeometry(.076, .02, tier === 'low' ? 3 : 5, lat), K.soften('<a fill="' + armC + '" stroke="#141428"/>', armC).match(/stroke="([^"]+)"/)[1], [s * .083, P.cute ? -.185 : -.225, .037], [Math.PI / 2, s * .2, 0]); if (P.wild) [-1, 0, 1].forEach(i => b.add(new T.ConeGeometry(.02, .075, 7), '#fff8e6', [s * .095 + i * .042, -.365, .075], [Math.PI - .25, 0, 0])); }));
  const feet = ghost ? [] : pair(s => { const g = new T.Group(), b = bag(), w = P.fierce ? 1.12 : 1; b.add(sph, P.footb, [0, -.075, .055], null, [.125 * w, .08, .175 * w]); b.add(new T.CylinderGeometry(.085, .1, .16, lat), P.footb, [0, .02, 0]); if (P.wild) [-1, 0, 1].forEach(i => b.add(new T.ConeGeometry(.022, .08, 7), '#fff8e6', [i * .065, -.115, .225], [Math.PI / 2 + .2, 0, 0])); g.position.set(s * (P.fierce ? .22 : .175), .158, 0); g.add(shadowy(new T.Mesh(b.geo(), plain))); hip.add(g); return g; });
  // the rolled edge of the clothes
  if (P.look.o) { const pt = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; let X = 60 + 40 * Math.sin(a), y = 0; for (let k = 0; k < 8; k++) { const t = (X - 6) / 108; y = 102 + 72 * t * (1 - t) - .5; X = 60 + O.at(y) * Math.sin(a); } pt.push(V3(K.x(X), K.y(y), Math.cos(a) * O.at(y) * K.DEPTH * U)); }
    const c = shadowy(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pt, true), tier === 'low' ? 24 : tier === 'mid' ? 40 : 72, .026, tier === 'low' ? 4 : tier === 'mid' ? 6 : 8, true), phys(tier, { color: new T.Color(sleeved ? armC : P.outfit).multiplyScalar(.74), roughness: .85 }))); bod.add(c); }
  if (hatGeo) { made = shadowy(new T.Mesh(hatGeo.geo, phys(tier, { vertexColors: true, roughness: hatGeo.metal ? .2 : .62, metalness: hatGeo.metal && tier !== 'low' ? .85 : 0, side: T.DoubleSide, clearcoat: hatGeo.metal ? 1 : 0 }))); if (hatGeo.glow) { made.material.emissive = new T.Color('#ffd84a'); made.material.emissiveIntensity = .7; made.castShadow = false; } bod.add(made); }
  const pack = list.find(q => q.pack); if (pack) { const g = new T.SphereGeometry(1, lat + 4, lat), p = g.attributes.position, f = v => Math.sign(v) * Math.pow(Math.abs(v), .55), b = bag(); for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i))); g.computeVertexNormals(); b.add(g, pack.pack, [0, .62, -.5], null, [.29, .36, .16]); b.add(g, pack.pack, [0, .5, -.64], null, [.2, .17, .08]); bod.add(shadowy(new T.Mesh(b.geo(), plain))); }
  let tris = 0; group.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
  if (tris > Q.most && coarse < 3) { group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); tex.dispose(); return person(code, tier, small, coarse * 1.14); }
  const spread = P.fierce ? .2 : P.cute ? .2 : .08;
  return { group, look: P.look, tris, ghost, top: hat ? 1.75 : 1.5, sash: hands,
    pose(t, s) {
      const w = s.go || 0, ph = t * 10, j = s.joy || 0, up = s.up || 0, busy = n => hands[n] ? .15 : 1, q = (t + (s.seed || 0) * 1.7) % 4.3, bl = q < .15 ? Math.sin(q / .15 * Math.PI) : 0;
      eyes.scale.y = 1 - .92 * bl; feet.forEach((f, i) => { const p = Math.sin(ph + (i ? Math.PI : 0)); f.rotation.x = p * .7 * w; f.position.y = .158 + Math.max(0, -p) * .07 * w; f.position.z = -p * .09 * w; });
      arms[0].rotation.set(-Math.sin(ph) * .8 * w * busy('l') - (hands.l ? .35 : 0), 0, -spread - Math.max(j * 2.2, up * 2.4) * busy('l')); arms[1].rotation.set(Math.sin(ph) * .8 * w * busy('r') - (hands.r ? .35 : 0), 0, spread + Math.max(j * 2.2, up * 2.4) * busy('r') + (s.wave && !hands.r ? 2.2 + Math.sin(t * 12) * .35 : 0));
      const idle = 1 - w, br = Math.sin(t * 2.1 + (s.seed || 0)); bod.position.y = Math.abs(Math.sin(ph)) * .05 * w + (ghost ? .12 + Math.sin(t * 1.8) * .05 : 0); bod.rotation.set(.09 * w, 0, Math.sin(ph) * .05 * w + Math.sin(t * .9 + (s.seed || 0)) * .02 * idle); bod.scale.set(1 - br * .006 * idle, 1 + br * .011 * idle - .1 * (s.squash || 0), 1 - br * .006 * idle);
    },
    dispose() { group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); tex.dispose(); sph.dispose(); } };
}
const cache = new Map();
async function avatar(code, o = {}) {
  const tier = TIERS[o.tier] ? o.tier : 'mid', group = new T.Group(); let now = await person(code, tier), n = 0; group.add(now.group);
  return { group, get look() { return now.look; }, get tris() { return now.tris; }, get top() { return now.top; }, pose(t, s) { now.pose(t, s); },
    // the newest change wins, however long each takes to draw
    async dress(c) { const k = ++n, next = await person(c, tier); if (k !== n) { next.dispose(); return false; } group.remove(now.group); now.dispose(); now = next; group.add(now.group); return true; }, dispose() { n++; now.dispose(); } };
}

/* ---------- companions ---------- */
let worker = null, asks = {}, askId = 0; const made = {};
const here = (() => { try { return new URL('.', document.currentScript.src).href; } catch (e) { return 'world/'; } })();
function store() { return store.p || (store.p = new Promise(ok => { try { const r = indexedDB.open('sfa-world', 1); r.onupgradeneeded = () => r.result.createObjectStore('shapes'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } })); }
async function remember(k, v) { const d = await store(); if (!d) return null; return new Promise(ok => { try { const t = d.transaction('shapes', v ? 'readwrite' : 'readonly'), r = v ? t.objectStore('shapes').put(v, k) : t.objectStore('shapes').get(k); r.onsuccess = () => ok(v ? null : r.result || null); r.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } }); }
function carve(name, most) {
  return new Promise(ok => {
    const local = () => ok(root.WORLD_SCULPT.fit(root.WORLD_BEASTS[name](), most));
    try { if (worker === null) { worker = new Worker(here + 'sculpt-worker.js'); worker.onmessage = e => { const f = asks[e.data.id]; delete asks[e.data.id]; if (f) f.ok(e.data.B); }; worker.onerror = () => { worker = false; Object.values(asks).forEach(f => f.local()); asks = {}; }; } } catch (e) { worker = false; }
    if (!worker) return local(); const id = ++askId; asks[id] = { ok, local }; worker.postMessage({ id, name, most });
  });
}
function shape(name, tier) {
  const most = TIERS[tier].pet - (name === 'snake' ? (tier === 'high' ? 3960 : 2000) : name === 'butterfly' ? 800 : 700), k = VER + name + most;
  return made[k] || (made[k] = (async () => {
    let B = await remember(k); if (!B || !B.pos || !B.idx) { B = await carve(name, most); remember(k, B); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(B.pos, 3)); G.setAttribute('normal', new T.BufferAttribute(B.nor, 3)); G.setAttribute('color', new T.BufferAttribute(B.col, 3)); G.setAttribute('skinIndex', new T.BufferAttribute(B.si, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(B.sw, 4)); G.setIndex(new T.BufferAttribute(B.idx, 1)); return { geo: G, spec: root.WORLD_BEASTS[name](), tris: B.tris };
  })());
}
function rig(B, mat) {
  const M = new T.SkinnedMesh(B.geo, mat), list = [], bone = {}, rest = {}; B.spec.bones.forEach(b => { const o = new T.Bone(), p = b[1] && B.spec.bones.find(q => q[0] === b[1]); bone[b[0]] = o; list.push(o); o.position.set(b[2] - (p ? p[2] : 0), b[3] - (p ? p[3] : 0), b[4] - (p ? p[4] : 0)); rest[b[0]] = o.position.clone(); (b[1] ? bone[b[1]] : M).add(o); });
  M.updateMatrixWorld(true); M.bind(new T.Skeleton(list)); shadowy(M); M.frustumCulled = false;
  return { mesh: M, bone, rest, pin(n, o, x, y, z) { const r = B.spec.bones.find(q => q[0] === n); o.position.set(x - r[2], y - r[3], z - r[4]); bone[n].add(o); return o; } };
}
const irises = {};
function iris(c, slit) {
  const k = c + slit; if (irises[k]) return irises[k]; const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s; const g = cv.getContext('2d'), cx = s * .25, cy = s * .5, R = 34; g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
  const r = g.createRadialGradient(cx, cy + 4, 3, cx, cy, R); r.addColorStop(0, c); r.addColorStop(.8, c); r.addColorStop(1, '#1a0d22'); g.fillStyle = r; g.beginPath(); g.ellipse(cx, cy, R * .5, R, 0, 0, 7); g.fill(); g.fillStyle = '#0d0612'; g.beginPath(); g.ellipse(cx, cy, slit ? R * .1 : R * .3, slit ? R * .74 : R * .6, 0, 0, 7); g.fill();
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return irises[k] = t;
}
function eye(r, c, lid, slit, tier, mood) {
  const few = tier === 'low', g = new T.Group(); if (mood === 2) r *= 1.16; g.add(new T.Mesh(new T.SphereGeometry(r, few ? 10 : 18, few ? 8 : 12), phys(tier, { map: iris(c, slit), roughness: .08, clearcoat: 1, clearcoatRoughness: .03 })));
  const h = new T.MeshBasicMaterial({ color: '#fff' }); [[-.3, .42, .84, .2], [.34, -.28, .88, .1]].slice(0, few ? 1 : 2).forEach(q => { const m = new T.Mesh(new T.SphereGeometry(r * q[3], 6, 5), h); m.position.set(q[0] * r, q[1] * r, q[2] * r); g.add(m); });
  const L = new T.Mesh(new T.SphereGeometry(r * 1.09, few ? 8 : 16, few ? 4 : 7, 0, Math.PI * 2, 0, Math.PI * .5), phys(tier, { color: lid, roughness: .55 })); L.rotation.x = g.userData.open = mood === 1 ? -.42 : -.92; g.add(L); g.userData.lid = L; return g;
}
const blink = (E, t, seed) => { const q = (t + seed) % 4.2, k = q < .16 ? Math.sin(q / .16 * Math.PI) : 0; E.forEach(e => { e.userData.lid.rotation.x = mix(e.userData.open, .62, k); }); };
const smile = (w, h, c = '#2a1420', r = .012) => new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V3(-w, 0, 0), V3(0, -h * 2, .02), V3(w, 0, 0)), 8, r, 5), new T.MeshStandardMaterial({ color: c, roughness: .4 }));
const glossy = (tier, c) => phys(tier, { color: c, roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }), ball = (r, m, x = 1, y = 1, z = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 12, 9), m); o.scale.set(x, y, z); return o; };

// how each family of models moves. Every entry: (R: the rig, tier, mood) -> { scale, fly, hover, pose }
const MOVE = {};
const prowler = o => (R, tier, mood) => {
  const E = pair(s => R.pin('head', eye(.07, o.iris, o.lid, o.slit, tier, mood), s * .108 * (o.wide || 1), .875, .505)); E.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * .26; e.rotation.x = -.08; });
  R.pin('head', ball(.03, glossy(tier, o.nose), 1.25, .85, .9), 0, .805 + (o.up || 0), .5 + o.snout); const m = R.pin('head', smile(.045, .02), 0, .752 + (o.up || 0), .5 + o.snout - .017); m.rotation.x = .3;
  if (o.whiskers && tier !== 'low') pair(s => [0, 1].forEach(i => { const w = new T.Mesh(new T.CylinderGeometry(.0035, .002, .2, 4), new T.MeshBasicMaterial({ color: '#fff' })); w.rotation.z = s * (1.45 + i * .22); R.pin('head', w, s * .19, .79 - i * .035, .55); }));
  if (mood === 1) pair(s => { const f = new T.Mesh(new T.ConeGeometry(.014, .05, 6), glossy(tier, '#fff8e6')); f.rotation.x = Math.PI; R.pin('head', f, s * .035, .725 + (o.up || 0), .5 + o.snout - .03); });
  const b = R.bone, L = ['FL', 'BR', 'FR', 'BL'];
  return { scale: o.scale || .82, pose(t, s) { const w = s.go || 0, ph = t * 11, sit = 1 - w; L.forEach((n, i) => { const p = ph + (i > 1 ? Math.PI : 0), up = Math.max(0, Math.cos(p)); b[n].rotation.x = Math.sin(p) * .62 * w; b[n + '2'].rotation.x = (n[0] === 'F' ? -1 : 1) * -up * .9 * w; });
    b.root.position.y = R.rest.root.y + Math.abs(Math.sin(ph)) * .035 * w + Math.sin(t * 2.2) * .006 + (s.hop || 0) / .82; b.hips.rotation.y = Math.sin(ph) * .08 * w; b.chest.rotation.y = -Math.sin(ph) * .06 * w; b.head.rotation.set(Math.sin(t * 1.1) * .05 - .05 * w, Math.sin(t * .63) * .32 * sit, Math.sin(t * .8) * .1 * sit); b.earL.rotation.z = Math.max(0, Math.sin(t * 1.7) - .9) * 3; b.earR.rotation.z = -Math.max(0, Math.sin(t * 1.3 + 2) - .9) * 3;
    ['t1', 't2', 't3'].forEach((n, i) => { b[n].rotation.y = Math.sin(t * (2.2 + w * 5) - i * .8) * (.22 + .1 * i); b[n].rotation.x = .12 * w - Math.sin(t * 1.4 - i) * .05; }); blink(E, t, 1); } };
};
MOVE.fox = prowler({ iris: '#b8620c', lid: '#d96a1c', nose: '#1b1016', snout: .185 }); MOVE.wolf = prowler({ iris: '#f2b51d', lid: '#69748a', nose: '#1b1016', snout: .235, slit: 0, scale: .9 }); MOVE.kitten = prowler({ iris: '#3f9e52', lid: '#dd8d3b', nose: '#ff8fa6', snout: .148, up: .012, slit: 1, whiskers: 1, scale: .72 });
const birdy = o => (R, tier, mood) => {
  const E = pair(s => R.pin('head', eye(o.r, o.iris, o.lid, 0, tier, mood), s * o.at[0], o.at[1], o.at[2])); E.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * o.turn; }); const k = new T.Mesh(new T.ConeGeometry(.036, .1, 12), glossy(tier, '#f0a020')); k.rotation.x = 2.72; R.pin('head', k, 0, .665, o.beak); const b = R.bone;
  return { scale: .8, fly: 1, pose(t, s) { const f = s.air || 0, q = Math.sin(t * 13); ['L', 'R'].forEach((n, i) => { const d = i ? 1 : -1; b['w' + n].rotation.z = d * f * (1.35 + q * .75); b['w' + n + '2'].rotation.z = d * f * (.35 + Math.sin(t * 13 - .9) * .55); b['w' + n].rotation.x = -f * .15; }); b.body.rotation.x = f * .45; const c = t % 7, turn = c < 2 ? 0 : c < 2.4 ? (c - 2) / .4 : c < 4 ? 1 : c < 4.4 ? 1 - (c - 4) / .4 * 2 : c < 6 ? -1 : -(1 - Math.min(1, (c - 6) / .5)); b.head.rotation.set(-f * .4, turn * .95 * (1 - f), Math.sin(t * .9) * .09 * (1 - f)); b.body.scale.y = 1 + Math.sin(t * 2.2) * .012; b.root.position.y = R.rest.root.y + (s.hop || 0); blink(E, t, 2.2); } };
};
MOVE.owl = birdy({ r: .077, iris: '#ffae12', lid: '#8a5a38', at: [.098, .735, .205], turn: .14, beak: .252 }); MOVE.falcon = birdy({ r: .05, iris: '#5a3413', lid: '#4c5973', at: [.105, .755, .15], turn: .5, beak: .215 });
MOVE.dragon = (R, tier, mood) => {
  const E = pair(s => R.pin('head', eye(.07, '#7bdc3a', '#2a9c80', 1, tier, mood), s * .112, .87, .205)); E.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * .3; }); const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.16, .34, .52, .42); s.quadraticCurveTo(.5, .28, .56, .16); s.quadraticCurveTo(.44, .16, .4, .02); s.quadraticCurveTo(.28, .06, .2, -.08); s.quadraticCurveTo(.1, -.02, 0, 0);
  const wg = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: tier !== 'low', bevelSize: .012, bevelThickness: .01, bevelSegments: 2, curveSegments: tier === 'low' ? 3 : 8 }), wm = phys(tier, { color: '#ff9a3d', roughness: .4, clearcoat: .4, side: T.DoubleSide, emissive: new T.Color('#ff5a1f'), emissiveIntensity: .12 }), W = pair(d => { const h = new T.Group(), m = shadowy(new T.Mesh(wg, wm)); m.scale.set(1.05, 1.05, 1); h.add(m); if (d < 0) h.scale.x = -1; return R.pin('body', h, d * .07, .45, -.17); }), m = R.pin('head', smile(.07, .022), 0, .728, .318); m.rotation.x = .25; const b = R.bone;
  return { scale: .82, fly: 1, hover: 1, pose(t, s) { const g = s.go || 0, q = Math.sin(t * 8); W.forEach((w, i) => { const d = i ? 1 : -1; w.rotation.y = d * (-.35 - q * .62); w.rotation.z = d * q * .12; }); b.body.position.y = R.rest.body.y - Math.sin(t * 8 + .6) * .03; b.body.rotation.x = .15 + g * .35; b.head.rotation.set(-.12 - g * .3 + Math.sin(t * 1.3) * .06, Math.sin(t * .7) * .3 * (1 - g), Math.sin(t * .9) * .08); ['lL', 'lR'].forEach((n, i) => { b[n].rotation.x = .35 + Math.sin(t * 3 + i * 2) * .15 + g * .4; }); ['t1', 't2', 't3'].forEach((n, i) => { b[n].rotation.y = Math.sin(t * 2.4 - i * .9) * .3; b[n].rotation.x = Math.sin(t * 1.7 - i * .7) * .14; }); b.root.position.y = R.rest.root.y + (s.hop || 0); blink(E, t, 3); } };
};
MOVE.monkey = (R, tier, mood) => {
  const E = pair(s => R.pin('head', eye(.058, '#6a3a1c', '#e6bd8c', 0, tier, mood), s * .085, .83, .2)); E.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * .2; }); R.pin('head', ball(.02, glossy(tier, '#7a4326'), 1.5, .7, .8), 0, .755, .25); const m = R.pin('head', smile(.08, .028), 0, .71, .235); m.rotation.x = .3; const b = R.bone;
  return { scale: .8, pose(t, s) { const w = s.go || 0, ph = t * 10, j = Math.min(1, (s.hop || 0) * 4), idle = 1 - w; b.lL.rotation.x = Math.sin(ph) * .8 * w; b.lR.rotation.x = -Math.sin(ph) * .8 * w; b.aL.rotation.set(-Math.sin(ph) * .8 * w, 0, -.1 - 2.2 * j); b.aR.rotation.set(Math.sin(ph) * .8 * w, 0, .1 + 2.2 * j); b.root.position.y = R.rest.root.y + Math.abs(Math.sin(ph)) * .06 * w + (s.hop || 0); b.body.rotation.z = Math.sin(ph) * .08 * w; b.head.rotation.set(Math.sin(t * 1.3) * .05, Math.sin(t * .7) * .35 * idle, Math.sin(t * 1.1) * .13 * idle); ['t1', 't2', 't3'].forEach((n, i) => { b[n].rotation.y = Math.sin(t * 2.1 - i * .8) * .28; b[n].rotation.x = Math.sin(t * 1.3 - i) * .1; }); blink(E, t, .4); } };
};
MOVE.lizard = (R, tier, mood) => {
  const E = pair(s => R.pin('head', eye(.05, '#ffc21f', '#35994f', 1, tier, mood), s * .118, .4, .4)); E.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * .75; }); const m = R.pin('head', smile(.09, .018), 0, .265, .575); m.rotation.x = .2; const b = R.bone;
  return { scale: .95, pose(t, s) { const w = s.go || 0, ph = t * 12, still = 1 - w; [['FL', 0], ['BR', 0], ['FR', 1], ['BL', 1]].forEach(([n, o]) => { const p = ph + o * Math.PI; b[n].rotation.y = Math.sin(p) * .55 * w * (n[1] === 'L' ? -1 : 1); b[n].rotation.z = Math.max(0, Math.cos(p)) * .3 * w * (n[1] === 'L' ? -1 : 1); }); b.body.rotation.y = Math.sin(ph) * .14 * w; b.head.rotation.set(-Math.max(0, Math.sin(t * 2.6)) * .16 * still, -Math.sin(ph) * .16 * w + Math.sin(t * .6) * .3 * still, 0); ['t1', 't2', 't3'].forEach((n, i) => { b[n].rotation.y = Math.sin(w > .3 ? ph - i * .9 - .6 : t * 1.7 - i * .8) * (.2 + .12 * i); }); b.root.position.y = R.rest.root.y + (s.hop || 0); blink(E, t, 1.9); } };
};
MOVE.octopus = (R, tier, mood) => {
  const E = pair(s => R.pin('body', eye(.075, '#7a2bd1', '#c9426b', 0, tier, mood), s * .115, .57, .24)); E.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * .3; }); R.pin('body', smile(.06, .024), 0, .47, .25); const b = R.bone;
  return { scale: .8, fly: 1, hover: 1, pose(t, s) { const w = s.go || 0; for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2, p = Math.sin(t * (2.2 + 3 * w) - i * .8), c = .12 + p * .24; b['k' + i].rotation.set(-Math.cos(a) * -c, 0, Math.sin(a) * c); const d = Math.sin(t * (2.2 + 3 * w) - i * .8 - 1) * .42; b['k' + i + 'b'].rotation.set(Math.cos(a) * d, 0, -Math.sin(a) * d); } const q = Math.sin(t * (2.2 + 3 * w)); b.body.scale.set(1 + q * .03, 1 - q * .045, 1 + q * .03); b.body.rotation.x = w * .3; b.root.position.y = R.rest.root.y + (s.hop || 0) + q * .02; blink(E, t, 2.7); } };
};
MOVE.ghost = (R, tier, mood) => {
  R.mesh.material.transparent = true; R.mesh.material.opacity = .9; R.mesh.material.emissive = new T.Color('#8f9bff'); R.mesh.material.emissiveIntensity = .22; const dark = glossy(tier, '#231a3d'), hi = new T.MeshBasicMaterial({ color: '#fff' }), E = pair(s => { const g = new T.Group(), e = ball(.05, dark, .85, mood === 1 ? .8 : mood === 2 ? 1.6 : 1.35, .5), h = ball(.014, hi); h.position.set(-.012, .03, .026); g.add(e, h); g.rotation.y = s * .3; return R.pin('body', g, s * .09, .725, .222); }), m = R.pin('body', ball(.03, dark, 1.1, mood === 1 ? .7 : 1, .4), 0, .625, .242), b = R.bone; if (mood === 1) E.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * .5; });
  return { scale: .85, fly: 1, hover: 1, pose(t, s) { const w = s.go || 0, q = (t + 1.1) % 3.9, k = q < .16 ? Math.sin(q / .16 * Math.PI) : 0; E.forEach(e => { e.scale.y = 1 - .9 * k; }); m.scale.y = (mood === 1 ? .7 : 1) * (1 + Math.sin(t * 1.3) * .2); b.body.rotation.x = w * .4; b.body.rotation.z = Math.sin(t * 1.4) * .07; b.h1.rotation.set(-w * .5 + Math.sin(t * 3) * .12, 0, Math.sin(t * 2.4) * .1); b.h2.rotation.set(-w * .5 - Math.sin(t * 3) * .12, 0, -Math.sin(t * 2.4) * .1); b.aL.rotation.z = Math.sin(t * 2.2) * .3; b.aR.rotation.z = -Math.sin(t * 2.2 + .5) * .3; b.root.position.y = R.rest.root.y + (s.hop || 0); } };
};
function wingArt() {
  if (wingArt.t) return wingArt.t; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), P = new Path2D('M16 150 C20 60 120 6 214 16 C252 24 246 100 196 132 C232 150 226 224 168 240 C110 250 40 214 16 150 Z'); const r = g.createRadialGradient(30, 150, 10, 60, 130, 210); r.addColorStop(0, '#ffe36b'); r.addColorStop(.45, '#ff8a2f'); r.addColorStop(1, '#e33f7d'); g.fillStyle = r; g.fill(P); g.save(); g.clip(P); g.strokeStyle = '#2b1746'; g.lineWidth = 5; [[230, 20], [250, 70], [215, 128], [190, 150], [200, 215], [130, 250]].forEach(p => { g.beginPath(); g.moveTo(16, 150); g.quadraticCurveTo((16 + p[0]) / 2, (150 + p[1]) / 2 - 12, p[0], p[1]); g.stroke(); }); g.lineWidth = 26; g.stroke(P); g.fillStyle = '#fff'; [[205, 34], [226, 52], [232, 78], [212, 104], [206, 178], [196, 204], [172, 224]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill(); }); g.restore(); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return wingArt.t = t;
}
MOVE.butterfly = (R, tier, mood) => {
  const E = pair(s => R.pin('head', eye(.052, '#4b2bd1', '#3a2a55', 0, tier, mood), s * .06, .75, .125)); E.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * .35; }); R.pin('head', smile(.03, .014, '#ffb3c8', .008), 0, .69, .15); const mat = phys(tier, { map: wingArt(), alphaTest: .5, side: T.DoubleSide, roughness: .35, clearcoat: .5, emissive: new T.Color('#ff7a4a'), emissiveIntensity: .1 }), g = new T.PlaneGeometry(.62, .62, 8, 8); g.translate(.29, .06, 0); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.12 * p.getX(i) * p.getX(i) + .03 * Math.sin(p.getY(i) * 6)); g.computeVertexNormals(); }
  const W = pair(d => { const h = new T.Group(); h.add(shadowy(new T.Mesh(g, mat))); if (d < 0) h.scale.x = -1; return R.pin('body', h, d * .035, .5, -.02); }), b = R.bone;
  return { scale: .7, fly: 1, pose(t, s) { const f = s.air || 0, q = Math.sin(t * mix(2.2, 11, f)); W.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * mix(.75 + q * .45, .1 + q * .95, f); w.rotation.x = .1; }); b.body.rotation.x = f * .55; b.head.rotation.x = -f * .45; b.root.position.y = R.rest.root.y + (s.hop || 0) - q * .03 * f; blink(E, t, 1.4); } };
};

// the snake: a body swept along any path, scales and all
function serpent(tier) {
  const N = tier === 'high' ? 110 : 80, S = tier === 'low' ? 8 : tier === 'mid' ? 12 : 18, g = new T.BufferGeometry(), P = new Float32Array((N + 1) * (S + 1) * 3), Q = new Float32Array(P.length), uv = [], I = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) uv.push(i / N * 14, j / S); for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(I);
  const art = bump => { const k = bump ? 'b' : 'c'; if (serpent[k]) return serpent[k]; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = bump ? '#888' : '#36b05c'; x.fillRect(0, 0, 256, 256); if (!bump) { x.fillStyle = '#ffe9a0'; x.fillRect(0, 196, 256, 60); x.fillRect(0, 0, 256, 8); [['#17743c', 20, 40, 152], ['#ffd23f', 72, 66, 126]].forEach(q => { x.fillStyle = q[0]; x.beginPath(); x.moveTo(q[1], 96); x.lineTo(128, q[2]); x.lineTo(256 - q[1], 96); x.lineTo(128, q[3]); x.fill(); }); } for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const a = i * 16 + (j % 2) * 8, b = j * 16 + 8, r = x.createRadialGradient(a - 2, b - 2, 1, a, b, 9); r.addColorStop(0, bump ? '#fff' : '#ffffff38'); r.addColorStop(1, bump ? '#222' : '#00000030'); x.fillStyle = r; x.beginPath(); x.ellipse(a, b, 8, 7.5, 0, 0, 7); x.fill(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (!bump) t.encoding = T.sRGBEncoding; return serpent[k] = t; };
  const body = shadowy(new T.Mesh(g, phys(tier, { map: art(0), bumpMap: tier === 'high' ? art(1) : null, bumpScale: .006, roughness: .3, clearcoat: .8, clearcoatRoughness: .2 }))); body.frustumCulled = false; const up = V3(0, 1, 0), a = V3(), b = V3(), c = V3(), d = V3();
  // path(q): the tail at 0, the head at 1; returns the head's place and heading
  return { body, tris: N * S * 2, sweep(path) { const pt = []; for (let i = 0; i <= N; i++) pt.push(path(i / N)); for (let i = 0; i <= N; i++) { a.copy(pt[Math.min(N, i + 1)]).sub(pt[Math.max(0, i - 1)]).normalize(); b.crossVectors(up, a); if (b.lengthSq() < 1e-4) b.set(1, 0, 0); b.normalize(); c.crossVectors(a, b); const q = i / N, r = .095 * Math.min(1, .12 + q * 2.4) * (1 + .1 * Math.sin(q * Math.PI)); for (let j = 0; j <= S; j++) { const w = j / S * Math.PI * 2 - Math.PI * .6, k = (i * (S + 1) + j) * 3, cs = Math.cos(w), sn = Math.sin(w); d.set(b.x * cs + c.x * sn, b.y * cs + c.y * sn, b.z * cs + c.z * sn); P[k] = pt[i].x + d.x * r; P[k + 1] = pt[i].y + d.y * r * .92; P[k + 2] = pt[i].z + d.z * r; Q[k] = d.x; Q[k + 1] = d.y; Q[k + 2] = d.z; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; const h = pt[N], f = pt[N - 4]; return { at: h, yaw: Math.atan2(h.x - f.x, h.z - f.z) }; } };
}
// a companion rounded out from its picture; how it moves follows its family (sfa-companions.js)
async function toy(i, tier) {
  const it = A().CAT.p.items[i], cv = document.createElement('canvas'), px = 2; cv.width = VB[2] * px; cv.height = VB[3] * px; const g = cv.getContext('2d', { willReadFrequently: true }); g.font = 100 * px + 'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(it.e, (60 - VB[0]) * px, (120 - VB[1]) * px);
  const m = maskOf(cv, px), grp = new T.Group(); if (!m) return { group: grp, tris: 0, scale: 1, pose() { } }; const s = root.WORLD_PUFF.solid(m, { mode: 'pillow', z: 0, r: 34, th: 24, cell: tier === 'low' ? 5 : tier === 'mid' ? 3.6 : 2.8 }), pic = bleed(cv, m), tx = document.createElement('canvas'); tx.width = m.w; tx.height = m.h; tx.getContext('2d').drawImage(pic, 0, 0);
  const G = new T.BufferGeometry(), n = s.side.length, P = new Float32Array(n * 3), uv = new Float32Array(n * 2), base = m.y0 + m.h / m.sc - 1.5, k = .0092; for (let v = 0; v < n; v++) { P[v * 3] = (s.pos[v * 3] - 60) * k; P[v * 3 + 1] = (base - s.pos[v * 3 + 1]) * k; P[v * 3 + 2] = s.pos[v * 3 + 2] * k; uv[v * 2] = (s.uv[v * 2] - m.x0) * m.sc / m.w; uv[v * 2 + 1] = 1 - (s.uv[v * 2 + 1] - m.y0) * m.sc / m.h; }
  G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.setIndex(s.idx); G.computeVertexNormals(); const t = new T.CanvasTexture(tx); t.encoding = T.sRGBEncoding; const fam = root.SFA_COMPANIONS ? root.SFA_COMPANIONS.family(i) : 'stroll', fly = fam === 'perch' || fam === 'float', M = shadowy(new T.Mesh(G, phys(tier, { map: t, alphaTest: .5, side: T.DoubleSide, roughness: .4, clearcoat: .6, clearcoatRoughness: .25 }))), H = new T.Group(); H.add(M); H.rotation.y = -.45; grp.add(H);
  return { group: grp, tris: s.tris, scale: .8, fly, hover: fam === 'float', pose(t, q) { const w = q.go || 0, a = Math.abs(Math.sin(t * 9)); M.position.y = (fly ? Math.sin(t * 2.4) * .04 : a * .1 * w) + (q.hop || 0); M.rotation.z = Math.sin(t * 9) * .12 * w + Math.sin(t * 1.4) * .05; const sq = fly ? Math.sin(t * 5) * .03 : (1 - a) * .1 * w; M.scale.set(1 + sq, 1 - sq + Math.sin(t * 2.1) * .015, 1 + sq); }, dispose() { G.dispose(); M.material.dispose(); t.dispose(); } };
}
async function companion(i, mood = 0, o = {}) {
  const tier = TIERS[o.tier] ? o.tier : 'mid', name = K.BEASTS[i]; if (!i || !A().CAT.p.items[i]) return null; if (!name) return Object.assign(await toy(i, tier), { name: 'toy' });
  const B = await shape(name, tier), mat = phys(tier, { vertexColors: true, roughness: name === 'dragon' || name === 'snake' || name === 'lizard' ? .34 : .5, clearcoat: .45, clearcoatRoughness: .35, sheen: .25, sheenRoughness: .6, sheenColor: new T.Color('#ffdcb8') }), R = rig(B, mat), group = new T.Group();
  let out; if (name === 'snake') {
    const E = pair(s => R.pin('head', eye(.052, '#ffc21f', '#2b954b', 1, tier, mood), s * .098, .065, .1)); E.forEach((e, k) => { e.rotation.y = (k ? 1 : -1) * .42; }); const m = R.pin('head', smile(.075, .02), 0, -.028, .215); m.rotation.x = .2; const tg = new T.Mesh(new T.PlaneGeometry(.05, .16), new T.MeshBasicMaterial({ color: '#ff3b5c', side: T.DoubleSide })); tg.rotation.x = -1.4; R.pin('head', tg, 0, -.03, .3); const S = serpent(tier); group.add(S.body, R.mesh);
    out = { scale: 1, free: 1, tris: S.tris + B.tris, sweep(path, t, go) { const q = S.sweep(path); R.mesh.position.copy(q.at); R.mesh.rotation.y = q.yaw + Math.sin(t * .9) * .3 * (1 - go); const z = t % 2.3; tg.scale.y = z < .45 ? Math.abs(Math.sin(z * 16)) : .01; blink(E, t, .7); }, pose() { } };
  } else { out = MOVE[name](R, tier, mood); group.add(R.mesh); let n = 0; group.traverse(q => { if (q.isMesh) n += (q.geometry.index ? q.geometry.index.count : q.geometry.attributes.position.count) / 3; }); out.tris = n; }
  return Object.assign(out, { group, name, dispose() { R.mesh.skeleton.dispose(); group.traverse(q => { if (q.isMesh && !q.isSkinnedMesh) q.geometry.dispose(); if (q.isMesh) q.material.dispose(); }); } });
}
root.WORLD_CAST = { avatar, companion, TIERS, person };
})(window);
