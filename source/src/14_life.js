// ---------- life on the hill: birds, butterflies, jumping fish, fireflies; monsoon drips and the rising pond;
// seasons; sounds that belong to places; the map; the drone flight; saved scenes ----------
const LIFE = { t: 0, pondRise: 0 };
const birdMesh = (() => { const g = new GB(), c = [0.1, 0.09, 0.08];
  g.tri([0, 0, 0.06], [-0.36, 0.05, -0.1], [-0.04, 0, -0.1], c, M.DARK); g.tri([0, 0, 0.06], [0.36, 0.05, -0.1], [0.04, 0, -0.1], c, M.DARK); g.ell(0, 0, -0.02, 0.04, 0.03, 0.13, c, M.DARK, 6, { exact: true }); return buildMesh(gl, g); })();
const flyMesh = (() => { const g = new GB(); for (const s of [-1, 1]) { g.tri([0, 0, 0.02], [s * 0.05, 0.005, 0.05], [s * 0.055, 0.003, -0.01], [0.95, 0.55, 0.1], M.SHEET); g.tri([0, 0, -0.005], [s * 0.04, 0.003, -0.01], [s * 0.03, 0.002, -0.045], [0.9, 0.3, 0.08], M.SHEET); }
  g.ell(0, 0, 0, 0.006, 0.006, 0.03, [0.1, 0.08, 0.06], M.DARK, 6, { exact: true }); return buildMesh(gl, g); })();
const fishMesh = (() => { const g = new GB(); g.ell(0, 0, 0, 0.05, 0.06, 0.16, [0.95, 0.45, 0.12], M.SHEET, 10, { exact: true }); g.tri([0, 0, -0.14], [0, 0.07, -0.24], [0, -0.07, -0.24], [0.95, 0.5, 0.15], M.SHEET); return buildMesh(gl, g); })();
// dragonflies over the pond and stream: a long blue-green body and four clear wings
const dragonMesh = (() => { const g = new GB(); g.ell(0, 0, 0, 0.008, 0.008, 0.06, [0.08, 0.42, 0.45], M.SHEET, 6, { exact: true }); g.ell(0, 0, 0.055, 0.014, 0.013, 0.014, [0.1, 0.3, 0.32], M.SHEET, 6, { exact: true });
  for (const s of [-1, 1]) for (const z of [0.03, 0.005]) g.tri([0, 0.004, z], [s * 0.075, 0.008, z + 0.012], [s * 0.07, 0.008, z - 0.008], [0.75, 0.82, 0.85], M.SHEET); return buildMesh(gl, g); })();
const glowMesh = (() => { const g = new GB(); g.ell(0, 0, 0, 0.025, 0.025, 0.025, [0.85, 1.0, 0.45], M.FLAME, 8, { exact: true }); return buildMesh(gl, g); })();
srand(4242);
const FLOCKS = [0, 1, 2].map(k => ({ c: [rr(-80, 120), 0, rr(-60, 200)], r: rr(50, 110), h: rr(35, 60), sp: rr(0.08, 0.14) * (k % 2 ? 1 : -1), ph: rr(0, TAU), birds: Array.from({ length: 6 + k }, (_, i) => ({ o: [rr(-4, 4), rr(-1.5, 1.5), rr(-4, 4)], f: rr(0, TAU) })) }));
const DRAGONS = Array.from({ length: 8 }, (_, i) => { const a = rr(0, TAU), r = POND.R + rr(-2, 2); const home = i < 5 ? [POND.x + Math.cos(a) * r, 0, POND.z + Math.sin(a) * r] : (() => { const p = STREAM_PTS[Math.floor(rr(10, STREAM_PTS.length - 10))]; return [p[0], 0, p[1]]; })();
  home[1] = TH(home[0], home[2]) + rr(0.6, 1.3); return { home, p: home.slice(), tgt: home.slice(), yaw: 0, wait: rr(0, 2) }; });
const FLIES = Array.from({ length: 14 }, (_, i) => { const bed = i < 10 ? [rr(-18, 18), 14.4] : [rr(0, 6), rr(-15.5, -13)]; return { home: [bed[0], GY + 0.6, bed[1]], p: [bed[0], GY + 0.6, bed[1]], v: [0, 0, 0], f: rr(0, TAU) }; });
const BUGS = Array.from({ length: 46 }, () => { const a = rr(0, TAU), r = rr(16, 40), x = Math.cos(a) * r, z = Math.sin(a) * r + 2; return { home: [x, TH(x, z) + rr(0.4, 1.6), z], p: [x, 0, z], ph: rr(0, TAU) }; });
const FISH = { t: -1, a: [0, 0, 0], b: [0, 0, 0], next: 3 };
const DROPS_N = 220, drops = new Float32Array(DROPS_N * 4), dropV = new Float32Array(DROPS_N); let dropI = 0;
for (let i = 0; i < DROPS_N; i++) drops[i * 4 + 3] = 9;
const dropVAO = gl.createVertexArray(), dropVB = gl.createBuffer();
gl.bindVertexArray(dropVAO); gl.bindBuffer(gl.ARRAY_BUFFER, dropVB); gl.bufferData(gl.ARRAY_BUFFER, drops, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
const EAVE = (() => { const O = HS + 0.6, y = roofH(O, 0) - 0.05, pts = []; for (let t = -O; t < O; t += 0.35) pts.push([t, y, O], [t, y, -O], [O, y, t], [-O, y, t]); return pts; })();
const lm = m4();
function stepLife(dt) {
  LIFE.t += dt; const t = LIFE.t;
  // butterflies drift between the flowers in daylight
  for (const f of FLIES) { f.f += dt * 22; const d = vsub(f.home, f.p); f.v = vadd(vsc(f.v, Math.exp(-dt * 1.5)), vsc(vadd(vsc(d, 0.8), [rr(-1, 1), rr(-0.6, 0.8), rr(-1, 1)]), dt * 3)); f.p = vadd(f.p, vsc(f.v, dt)); if (f.p[1] < GY + 0.3) f.p[1] = GY + 0.3; if (Math.random() < dt * 0.15) f.home = [f.home[0] + rr(-1.5, 1.5), GY + rr(0.4, 1.0), f.home[2] + rr(-0.6, 0.6)]; }
  for (const b of BUGS) { b.p = [b.home[0] + Math.sin(t * 0.3 + b.ph) * 1.2, b.home[1] + Math.sin(t * 0.5 + b.ph * 2) * 0.4, b.home[2] + Math.cos(t * 0.27 + b.ph) * 1.2]; }
  // dragonflies hover, then dart to a new spot nearby
  for (const d of DRAGONS) { d.wait -= dt; if (d.wait < 0) { d.tgt = vadd(d.home, [rr(-3, 3), rr(-0.3, 0.5), rr(-3, 3)]); d.wait = rr(0.6, 2.5); }
    const dv = vsub(d.tgt, d.p), k = 1 - Math.exp(-dt * 4); d.p = vadd(d.p, vsc(dv, k)); if (vlen(dv) > 0.05) d.yaw = Math.atan2(dv[0], dv[2]); }
  // a fish jumps now and then
  FISH.next -= dt; if (FISH.next < 0 && FISH.t < 0 && WORLDCFG.pond) { const a = rr(0, TAU), r = rr(2, POND.R - 3), d = rr(0, TAU), y = POND.wy + LIFE.pondRise; FISH.a = [POND.x + Math.cos(a) * r, y, POND.z + Math.sin(a) * r]; FISH.b = vadd(FISH.a, [Math.cos(d) * 0.9, 0, Math.sin(d) * 0.9]); FISH.t = 0; puff(FISH.a, 4, 0.5); }
  if (FISH.t >= 0) { FISH.t += dt / 0.75; if (FISH.t >= 1) { FISH.t = -1; FISH.next = rr(3, 9); puff(FISH.b, 5, 0.6); splash(FISH.b[0], FISH.b[2]); if (Math.hypot(FISH.b[0] - cam.pos[0], FISH.b[2] - cam.pos[2]) < 25) sndHit(1.1, 'soft', 'splash'); } }
  // monsoon: water drips off the eaves; the pond fills a little
  const rain = L.rain || 0;
  LIFE.pondRise += ((rain > 0.3 ? 0.28 * Math.min(1, rain) : 0) - LIFE.pondRise) * (1 - Math.exp(-dt / 40));
  if (rain > 0.2 && Math.hypot(cam.pos[0], cam.pos[2]) < 40) for (let k = 0; k < Math.round(rain * 6); k++) { const e = EAVE[(Math.random() * EAVE.length) | 0], i = dropI++ % DROPS_N; drops[i * 4] = e[0]; drops[i * 4 + 1] = e[1]; drops[i * 4 + 2] = e[2]; drops[i * 4 + 3] = 0.2; dropV[i] = -rr(0.5, 1.5); }
  for (let i = 0; i < DROPS_N; i++) { if (drops[i * 4 + 3] > 1.5) continue; dropV[i] -= 9.8 * dt; drops[i * 4 + 1] += dropV[i] * dt; const gy = Math.abs(drops[i * 4]) < HS + 3.2 && Math.abs(drops[i * 4 + 2]) < HS + 3.2 ? (Math.max(Math.abs(drops[i * 4]), Math.abs(drops[i * 4 + 2])) > HS ? 0 : GY) : TH(drops[i * 4], drops[i * 4 + 2]); if (drops[i * 4 + 1] < gy) drops[i * 4 + 3] = 9; }
}
function drawLife(prog) {
  const t = LIFE.t, day = L.day > 0.5, night = L.night > 0.55, wet = (L.rain || 0) > 0.3;
  // the pond water (it rises in the monsoon) with its lotus leaves
  if (WORLDCFG.pond) { m4model(lm, 0, LIFE.pondRise, 0, 0); drawMesh(prog, meshPond, lm); }
  if (day && !wet) {
    for (const F of FLOCKS) { const a = F.ph + t * F.sp, cx = F.c[0] + Math.cos(a) * F.r, cz = F.c[2] + Math.sin(a) * F.r, cy = TH(F.c[0], F.c[2]) + F.h, yaw = Math.atan2(-Math.cos(a) * Math.sign(F.sp), -Math.sin(a) * Math.sign(F.sp));
      for (const b of F.birds) { const fl = Math.sin(t * 11 + b.f); const q = qFromYaw(-yaw + PI); m4trs(lm, [cx + b.o[0] + Math.sin(t * 0.7 + b.f) * 0.8, cy + b.o[1] + fl * 0.05, cz + b.o[2]], q, [1.2, fl * 1.6, 1.2], [0, 0, 0]); drawMesh(prog, birdMesh, lm); } }
    for (const d of DRAGONS) { if (Math.hypot(d.p[0] - cam.pos[0], d.p[2] - cam.pos[2]) > 40) continue; const p = [d.p[0], d.p[1] + Math.sin(t * 9 + d.yaw) * 0.01, d.p[2]];
      m4trs(lm, p, qFromYaw(d.yaw), [1, 0.6 + 0.4 * Math.abs(Math.sin(t * 60)), 1], [0, 0, 0]); drawMesh(prog, dragonMesh, lm); }
    for (const f of FLIES) { if (Math.hypot(f.p[0] - cam.pos[0], f.p[2] - cam.pos[2]) > 30) continue; const w = 0.25 + 0.75 * Math.abs(Math.sin(f.f)), q = qFromYaw(Math.atan2(f.v[0], f.v[2])); m4trs(lm, f.p, q, [w, 1, 1], [0, 0, 0]); drawMesh(prog, flyMesh, lm); }
  }
  if (FISH.t >= 0) { const k = FISH.t, p = vadd(vadd(FISH.a, vsc(vsub(FISH.b, FISH.a), k)), [0, Math.sin(k * PI) * 0.6, 0]), d = vsub(FISH.b, FISH.a), q = new CQ().setFromEuler(-(0.5 - k) * 2.2, Math.atan2(d[0], d[2]), 0);
    m4trs(lm, p, q, [1, 1, 1], [0, 0, 0]); drawMesh(prog, fishMesh, lm); }
  if (night && !wet) for (const b of BUGS) { const on = Math.sin(t * 2.3 + b.ph * 7) > 0.2; if (!on || Math.hypot(b.p[0] - cam.pos[0], b.p[2] - cam.pos[2]) > 45) continue; m4trs(lm, b.p, { x: 0, y: 0, z: 0, w: 1 }, [1, 1, 1], [0, 0, 0]); drawMesh(prog, glowMesh, lm); }
}
function drawDrops(W, H) {
  if ((L.rain || 0) < 0.2) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, dropVB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, drops);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  progPt.use().m('uVP', VIEW.vp).f('uRes', W * 0.35, H * 0.35).v3('uCol', [0.5, 0.58, 0.65]); gl.bindVertexArray(dropVAO); gl.drawArrays(gl.POINTS, 0, DROPS_N);
  gl.depthMask(true); gl.disable(gl.BLEND);
}

// ---- seasons ----
const SEASON_ID = { monsoon: 0, harvest: 1, winter: 2 };
function seasonLight() { if (S.season === 'winter') { L.fog = Math.max(L.fog, 0.45); L.sunC = sc3(L.sunC, 0.85); } if (S.season === 'harvest') { const l = L.sunC[0] * 0.3 + L.sunC[1] * 0.59 + L.sunC[2] * 0.11; L.sunC = mix3(L.sunC, sc3([1.0, 0.75, 0.45], l), 0.2); } }

// ---- sounds that belong to places: running water, fire crackle, birds by day, crickets at night, the mill ----
let placeT = 0;
function sndPlaces(dt) {
  if (!AUD.ctx || !S.sound) return; const ctx = AUD.ctx, p = cam.pos;
  if (!AUD.water) { const src = ctx.createBufferSource(); src.buffer = AUD.noise; src.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 0.5; const gn = ctx.createGain(); gn.gain.value = 0; src.connect(f); f.connect(gn); gn.connect(AUD.master); src.start(); AUD.water = gn; }
  const s = streamNear(p[0], p[2]), dw = Math.min(s ? s.d : 99, Math.hypot(p[0] - POND.x, p[2] - POND.z) - POND.R + 6, Math.hypot(p[0] - WATERFALL.p[0], p[2] - WATERFALL.p[2]) * 0.25, TAP.on ? Math.hypot(p[0] - KW.tap.body.position.x, p[2] - KW.tap.body.position.z) * 2 : 99);
  AUD.water.gain.setTargetAtTime(clamp(0.22 - dw * 0.008, 0, 0.22), ctx.currentTime, 0.5);
  placeT -= dt; if (placeT > 0) return; placeT = 0.12;
  const fire = (STOVE.lit && Math.hypot(p[0] - KW.stove.body.position.x, p[2] - KW.stove.body.position.z) < 7) || (!KW.fire.off && Math.hypot(p[0] - KW.fire.body.position.x, p[2] - KW.fire.body.position.z) < 7);
  if (fire && Math.random() < 0.5) sndHit(0.65 + Math.random() * 0.5, 'wood', 'crackle' + (Math.random() * 3 | 0));
  const outside = Math.max(Math.abs(p[0]), Math.abs(p[2])) > HS + 0.5;
  if (L.day > 0.5 && (L.rain || 0) < 0.3 && Math.random() < (outside ? 0.06 : 0.015)) { const f0 = 2200 + Math.random() * 1600; for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) setTimeout(() => AUD.ctx && tone(f0 * (1 + Math.random() * 0.3), 0.025, 0.09), i * 120); }
  if (L.night > 0.6 && Math.random() < (outside ? 0.35 : 0.1)) tone(4300 + Math.random() * 300, outside ? 0.012 : 0.005, 0.05);
  if (Math.hypot(p[0] - MILL.c[0], p[2] - MILL.c[1]) < 30 && Math.random() < 0.08) sndHit(1.0, 'wood', 'mill');
}

// ---- the map: a painted plan of the hill; tap to go somewhere ----
const MAPV = { x0: -180, x1: 480, z0: -180, z1: 320 };
const mapImg = (() => {
  const c = document.createElement('canvas'), N = 220; c.width = N; c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N);
  const sx = (MAPV.x1 - MAPV.x0) / N, sz = (MAPV.z1 - MAPV.z0) / N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = MAPV.x0 + (i + 0.5) * sx, z = MAPV.z0 + (j + 0.5) * sz, h = TH(x, z), k = (j * N + i) * 4;
    let col = [70 + h * 0.25, 112 + h * 0.3, 52 + h * 0.15];
    if (h > 20) col = [95, 120, 100];
    if (terrW(angOf(x, z), ddOf(x, z)) > 0.5) col = (treadK(ddOf(x, z)) % 2) ? [150, 160, 70] : [120, 150, 60];
    const st = streamNear(x, z); if ((st && st.d < 2.5) || Math.hypot(x - POND.x, z - POND.z) < POND.R) col = [70, 120, 140];
    if (x > PLAT.x0 && x < PLAT.x1 && z > PLAT.z0 && z < PLAT.z1) col = [110, 140, 70];
    if (Math.abs(x) < HS && Math.abs(z) < HS) col = [150, 70, 45];
    const sh = 0.85 + 0.15 * Math.sin(h * 0.35); img.data.set([col[0] * sh, col[1] * sh, col[2] * sh, 255], k); }
  g.putImageData(img, 0, 0);
  g.strokeStyle = '#c98a4a'; g.lineWidth = 1.2; for (const t of TRAILS) { g.beginPath(); t.forEach(([x, z], i) => { const u = (x - MAPV.x0) / sx, v = (z - MAPV.z0) / sz; i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.stroke(); }
  return c;
})();
const MAP_PLACES = ['front', 'o_swing', 'o_well', 'o_terr', 'o_pond', 'o_mill', 'o_fall', 'o_marker', 'o_look'].map(k => { const v = SHOTS[k].v(); return { k, p: v.pos, label: SHOTS[k].label }; });
function drawMap() {
  const box = $('mapBox'); if (box.hidden) return; const c = $('mapC'), g = c.getContext('2d'), W = c.width, H = c.height;
  g.imageSmoothingEnabled = true; g.drawImage(mapImg, 0, 0, W, H);
  const toU = x => (x - MAPV.x0) / (MAPV.x1 - MAPV.x0) * W, toV = z => (z - MAPV.z0) / (MAPV.z1 - MAPV.z0) * H;
  g.font = '600 15px system-ui, sans-serif'; g.textAlign = 'left';
  for (const m of MAP_PLACES) { const u = toU(m.p[0]), v = toV(m.p[2]); g.fillStyle = '#f3e6cf'; g.beginPath(); g.arc(u, v, 5, 0, TAU); g.fill(); g.strokeStyle = '#2a1708'; g.lineWidth = 2; g.stroke(); }
  const p = camMode === 'walk' ? PL.p : cam.pos, u = toU(p[0]), v = toV(p[2]), f = [Math.sin(cam.yaw), -Math.cos(cam.yaw)];
  g.save(); g.translate(u, v); g.rotate(Math.atan2(f[1], f[0]) + PI / 2); g.fillStyle = '#e9a23b'; g.strokeStyle = '#2a1708'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke(); g.restore();
}
$('bMap').onclick = () => { const b = $('mapBox'); b.hidden = !b.hidden; $('bMap').classList.toggle('on', !b.hidden); drawMap(); };
$('mapC').addEventListener('pointerdown', e => {
  const r = e.currentTarget.getBoundingClientRect(), x = MAPV.x0 + (e.clientX - r.left) / r.width * (MAPV.x1 - MAPV.x0), z = MAPV.z0 + (e.clientY - r.top) / r.height * (MAPV.z1 - MAPV.z0);
  let best = null, bd = 1e9; for (const m of MAP_PLACES) { const d = Math.hypot(m.p[0] - x, m.p[2] - z); if (d < bd) { bd = d; best = m; } }
  if (best && bd < 25) goPlace(best.k); else { setCamMode('fly'); const y = TH(x, z) + 1.6; flyTo({ pos: [x, y, z], yaw: cam.yaw, pitch: -0.1, fov: cam.fov }, 1.2, 'smooth', () => setCamMode('walk')); }
});

// ---- drone flight: a long, smooth establishing move down the trail from the house to the pond and the mill ----
function droneKeys() {
  const t = TRAILS[0].concat(TRAILS[1]), K = [], n = 10;
  for (let i = 0; i < n; i++) { const p = t[Math.min(t.length - 1, Math.round(i / (n - 1) * (t.length - 1)))], q = t[Math.min(t.length - 1, Math.round(i / (n - 1) * (t.length - 1)) + 25)];
    const pos = [p[0] + 6, TH(p[0], p[1]) + 16 - i * 0.6, p[1] - 10], at = [q[0], TH(q[0], q[1]) + 1, q[1]]; K.push(lookKey(pos, at, 62 * DEG, i ? Math.max(3, S.kDur * 0.6) : 0)); }
  K.unshift(lookKey([30, 30, -30], [0, 2, 10], 58 * DEG, 0)); K[1].seg = Math.max(3, S.kDur * 0.6); return K;
}

// ---- scenes: save the whole moment and bring it back ----
const SC_KEYS = ['style', 'arcK', 'time', 'az', 'el', 'sunPow', 'rays', 'warm', 'lampPow', 'weather', 'wind', 'leaves', 'season', 'grade', 'fstop', 'focusMode', 'focus', 'shake', 'bars', 'mblur', 'expo', 'sat', 'bloom', 'stroke', 'brush', 'grain', 'mm', 'fov'];
let SCENES = store.get('scenes1') || [];
function renderScenes() { const box = $('scList'); box.textContent = '';
  SCENES.forEach((sc, i) => { const r = document.createElement('div'); r.className = 'shotRow'; const n = document.createElement('span'); n.textContent = sc.name; r.appendChild(n);
    const mk = (t, lab, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', lab); b.onclick = fn; r.appendChild(b); };
    mk('Load', 'Load ' + sc.name, () => loadScene(sc)); mk('✕', 'Delete ' + sc.name, () => { SCENES.splice(i, 1); store.set('scenes1', SCENES); renderScenes(); }); box.appendChild(r); });
  if (!SCENES.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = 'No scenes yet'; box.appendChild(p); } }
$('scSave').onclick = () => { const L0 = layoutData(); delete L0.c; const sc = { name: 'Scene ' + (SCENES.length + 1), cam: { pos: cam.pos.slice(), yaw: cam.yaw, pitch: cam.pitch, roll: cam.roll || 0, fov: cam.fov }, mode: camMode, set: Object.fromEntries(SC_KEYS.map(k => [k, S[k]])), layout: L0 };
  SCENES.push(sc); if (SCENES.length > 8) SCENES.shift(); store.set('scenes1', SCENES); renderScenes(); toast(sc.name + ' saved'); };
function loadScene(sc) { pushUndo(); Object.assign(S, sc.set); syncUI(); resize(); setFov(S.fov); if (sc.layout) applyLayout(sc.layout); setCamMode('fly'); setCam(sc.cam); cam.roll = sc.cam.roll || 0; if (sc.mode === 'walk') setCamMode('walk'); saveSettings(); toast(sc.name + ' loaded'); }
renderScenes();
