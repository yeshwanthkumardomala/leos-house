// ---------- 🧪 experiments, a weather station, and outdoor making: treehouse, blanket fort, stream dam, campfire ----------
// ---- water you can float things in (the tub) — light things float, dense ones sink ----
const WATERZ = [];
CAT.tub = ['Water tub', 'Science', g => { g.cyl(0, 0, 0, 0.5, 0.4, 20, [0.5, 0.52, 0.55], M.METAL, { caps: false }); g.cyl(0, 0, 0, 0.5, 0.01, 20, [0.5, 0.52, 0.55], M.METAL); g.cyl(0, 0.34, 0, 0.48, 0.01, 20, [0.25, 0.4, 0.45], 34); },
  { shapes: [SB(0, 0.01, 0, 0.9, 0.02, 0.9), SB(0, 0.2, 0.5, 1, 0.4, 0.04), SB(0, 0.2, -0.5, 1, 0.4, 0.04), SB(0.5, 0.2, 0, 0.04, 0.4, 1), SB(-0.5, 0.2, 0, 0.04, 0.4, 1)] }, true];
PRESTEP.push(() => { WATERZ.length = 0; for (const o of objs) if (o.d.built === 'tub') { const p = originOf(o); WATERZ.push({ x: p[0], z: p[2], r: 0.47, y: p[1] + 0.34 }); }
  for (const w of WATERZ) for (const o of objs) { if (o.body.type !== Body.DYNAMIC || !o.inWorld) continue; const b = o.body, p = b.position; if (Math.hypot(p.x - w.x, p.z - w.z) > w.r) continue;
    const h = Math.max(0.02, o.max[1] - o.min[1]), sub = clamp((w.y - (p.y - (o.com[1] - o.min[1]))) / h, 0, 1); if (sub <= 0) continue;
    const vol = Math.max(1e-5, (o.max[0] - o.min[0]) * h * (o.max[2] - o.min[2])) * 0.6; b.applyForce(new Vec3(0, sub * vol * 1000 * 9.82, 0), b.position); b.velocity.scale(0.97, b.velocity); b.angularVelocity.scale(0.97, b.angularVelocity); b.wakeUp(); } });
function floatTest() { const p = front(1.6); act({ t: 'add', r: { k: 'tub', pos: p, ry: 0, uid: ++BUILD.uid } });
  setTimeout(() => { [['pebble', 0], ['plank', 0], ['ball', 0], ['bottle2', 0], ['biscuit', 0], ['flatstone', 0]].forEach(([k], i) => { const o = spawnObj(k, vadd(p, [rr(-0.25, 0.25), 0.8 + i * 0.15, rr(-0.25, 0.25)]), rr(0, TAU)); o.d.harvest = true; if (k === 'plank') { o.body.position.y += 0.3; } }); }, 300);
  sciPanel('Float or sink?', 'Watch: the plank, ball and biscuit float — they are lighter than the water they push aside. The pebble and flat stone sink. The bottle depends on how much water is inside it.'); }
// ---- rainbow from a glass of water in the sun ----
CAT.glass = ['Glass of water', 'Science', g => { g.cyl(0, 0, 0, 0.04, 0.12, 14, [0.8, 0.9, 0.95], M.METAL, { caps: false }); g.cyl(0, 0.001, 0, 0.038, 0.09, 14, [0.3, 0.5, 0.6], 34); }, { mass: 0.3 }, false, true];
const rainbowMesh = (() => { const g = new GB(); g.quad([-0.25, 0, 0], [0.25, 0, 0], [0.25, 0, 0.5], [-0.25, 0, 0.5], [1, 1, 1], 50, [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 1, 0]); return buildMesh(gl, g); })();
// ---- sundial (shadow clock) and a tray of sprouts on wet cloth ----
CAT.sundial = ['Shadow clock', 'Science', g => { g.cyl(0, 0, 0, 0.4, 0.04, 24, [0.62, 0.6, 0.55], M.STONE); g.cyl(0, 0.04, 0, 0.012, 0.35, 6, [0.4, 0.3, 0.2], M.WOOD, { rz: 0.3 }); for (let h = 0; h < 12; h++) { const a = h / 12 * TAU; g.box(Math.cos(a) * 0.33, 0.045, Math.sin(a) * 0.33, 0.06, 0.006, 0.012, [0.2, 0.15, 0.1], M.PAINT, { ry: -a }); } }, { shapes: [SC(0, 0, 0, 0.4, 0.05)] }, true];
CROPS.sprout = ['Sprouts', 2, [0.75, 0.85, 0.55], null, 'veg'];
CROP_MESH.sprout = [0, 1, 2, 3, 4, 5].map(st => { const g = new GB(); srand(st); g.box(0, 0.005, 0, 0.3, 0.01, 0.22, [0.9, 0.88, 0.82], M.CURTAIN); for (let i = 0; i < st * 12; i++) { const x = rr(-0.13, 0.13), z = rr(-0.09, 0.09), h = 0.01 + st * 0.012 * rr(0.6, 1.2); g.cyl(x, 0.01, z, 0.002, h, 4, [0.92, 0.9, 0.78], M.SHEET); if (st > 2) g.leaf(x, 0.01 + h, z, 0.01, 0.006, rr(0, TAU), -0.3, [0.4, 0.65, 0.2]); } return buildMesh(gl, g); });
CAT.sprouts = ['Sprouts on wet cloth', 'Science', g => { g.box(0, 0.01, 0, 0.34, 0.02, 0.26, [0.55, 0.4, 0.25], M.WOOD); }, { mass: 0.5 }];
// ---- weather station: rain gauge, wind vane and thermometer; tap it for the charts ----
CAT.wstation = ['Weather station', 'Science', g => { g.cyl(0, 0, 0, 0.03, 1.3, 6, [0.85, 0.85, 0.82], M.PAINT); g.box(0, 1.0, 0, 0.18, 0.25, 0.08, [0.9, 0.9, 0.86], M.PAINT); g.cyl(0.25, 0, 0, 0.05, 0.3, 10, [0.85, 0.9, 0.95], M.METAL, { caps: false }); }, { shapes: [SC(0, 0, 0, 0.05, 1.3)] }, true];
const vaneMesh = (() => { const g = new GB(); g.box(0, 0, 0, 0.5, 0.02, 0.02, [0.2, 0.2, 0.22], M.METAL); g.tri([0.25, 0, 0], [0.18, 0.05, 0], [0.18, -0.05, 0], [0.7, 0.15, 0.1], M.PAINT); g.quad([-0.25, -0.07, 0], [-0.15, -0.07, 0], [-0.15, 0.07, 0], [-0.25, 0.07, 0], [0.2, 0.2, 0.22], M.METAL); return buildMesh(gl, g); })();
const WLOG = []; let wlogT = 0;
function weatherTemp() { return 20 + 9 * L.day - 5 * L.rain + ({ monsoon: -1, harvest: 1, winter: -6 }[S.season] || 0); }
// ---- outdoor making ----
CAT.treehouse = ['Treehouse kit', 'Outdoor', g => { const w = [0.5, 0.36, 0.22]; g.box(0, 2.6, 0, 2.0, 0.08, 2.0, w, M.PLANK || M.WOOD); for (const [x, z] of [[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]]) g.cyl(x, 0, z, 0.06, 3.4, 6, [0.4, 0.3, 0.2], M.WOOD);
  for (const s of [-1, 1]) { g.box(s * 0.97, 3.0, 0, 0.05, 0.05, 2, w, M.WOOD); g.box(0, 3.0, s * 0.97, 2, 0.05, 0.05, w, M.WOOD); } for (let i = 0; i < 9; i++) g.box(0, 0.28 * i + 0.1, 1.15, 0.45, 0.03, 0.04, [0.6, 0.5, 0.3], M.WOOD); for (const x of [-0.22, 0.22]) g.cyl(x, 0, 1.15, 0.012, 2.6, 5, [0.7, 0.6, 0.4], M.PAINT); },
  { shapes: [SB(0, 2.6, 0, 2, 0.08, 2), SC(-0.95, 0, -0.95, 0.06, 3.4), SC(0.95, 0, -0.95, 0.06, 3.4), SC(0.95, 0, 0.95, 0.06, 3.4), SC(-0.95, 0, 0.95, 0.06, 3.4)] }, true];
CAT.fort = ['Blanket fort', 'Outdoor', g => { for (const [x, z] of [[-0.7, -0.6], [0.7, -0.6], [0.7, 0.6], [-0.7, 0.6]]) g.cyl(x, 0, z, 0.025, 0.95, 6, [0.45, 0.35, 0.22], M.WOOD); g.cyl(-0.7, 1.0, 0, 0.025, 1.4, 6, [0.45, 0.35, 0.22], M.WOOD, { rz: -PI / 2 }); },
  { shapes: [SC(-0.7, 0, -0.6, 0.03, 0.95), SC(0.7, 0, -0.6, 0.03, 0.95), SC(0.7, 0, 0.6, 0.03, 0.95), SC(-0.7, 0, 0.6, 0.03, 0.95), SB(0, 1.0, 0, 1.4, 0.05, 0.05)] }, true];
CAT.campfire = ['Campfire', 'Outdoor', g => { srand(8); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.ell(Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42, 0.1, 0.07, 0.08, [0.45, 0.43, 0.4], M.STONE, 7, { lumpy: 0.2 }); } for (let i = 0; i < 6; i++) g.cyl(0, 0.03, 0, 0.03, 0.55, 6, [0.35, 0.25, 0.15], M.WOOD, { ry: i * PI / 3, rz: PI / 2 - 0.35, rx: 0 }); }, { shapes: [SC(0, 0, 0, 0.5, 0.12)] }, true];
CAT.corn = ['Corn cob', 'Outdoor', g => { g.ell(0, 0.03, 0, 0.09, 0.03, 0.03, [0.95, 0.8, 0.2], M.SHEET, 10); g.leaf(0.08, 0.03, 0, 0.08, 0.03, 0, 0, [0.5, 0.6, 0.3]); }, { mass: 0.25 }, false, true];
const cornRoast = (() => { const g = new GB(); g.ell(0, 0.03, 0, 0.09, 0.03, 0.03, [0.55, 0.32, 0.1], M.SHEET, 10); return buildMesh(gl, g); })();
CAT.sticks = ['Firewood sticks', 'Outdoor', g => { for (let i = 0; i < 4; i++) g.cyl(0, 0.02 + i * 0.03, 0, 0.02, 0.5, 6, [0.4, 0.3, 0.18], M.WOOD, { rz: PI / 2, ry: i * 0.4 }); }, { mass: 0.8 }, false, true];
function scienceInteract(o) { const b = o.d.built;
  if (b === 'treehouse') { const top = vadd(originOf(o), [0, 2.65 + 1.55, 0]), up = PL.p[1] < originOf(o)[1] + 1.5; walkTo(up ? top : vadd(originOf(o), [0, 1.55, 1.7])); toast(up ? 'Up the rope ladder!' : 'Down you go', 1000); return true; }
  if (b === 'campfire') { o.lit = !o.lit; o.lamp = o.lit ? [0, 0.35, 0] : null; o.d.lampK = 1.3; o.off = false; toast(o.lit ? '🔥 The fire crackles · bring a corn cob close to roast it' : 'Fire out', 1800); return true; }
  if (b === 'corn' && o.roasted) { unspawn(o); toast('Mmm, smoky roasted corn!', 1400); return true; }
  if (b === 'wstation') { weatherPanel(); return true; }
  if (b === 'fort' && !o.cloth) { fortCloth(o); return true; }
  return false; }
function fortCloth(o) { const p = originOf(o), q = o.body.quaternion, ax = qrot(q, [1, 0, 0]), az = qrot(q, [0, 0, 1]);
  const c = new Cloth(16, 16, 2.0, 2.0, [0.62, 0.22, 0.18], M.BLANKET); c.damp = 0.96; c.r = 0.012; c.layFlat(vadd(p, vadd(vadd(vsc(ax, -1.0), vsc(az, -1.0)), [0, 1.15, 0])), ax, az); c.sleep = false; c.still = 0; cloths.push(c); o.cloth = c; toast('Threw a blanket over the sticks · a fort!', 1600); }
function outdoorTick(dt) {
  for (const o of objs) { if (!o.d.built) continue;
    if (o.d.built === 'campfire' && o.lit) { if (Math.random() < dt * 20) puff(vadd(originOf(o), [rr(-0.1, 0.1), 0.5, rr(-0.1, 0.1)]), 1, 0.15); o.d.lampK = 1.1 + 0.3 * Math.sin(performance.now() / 70) * Math.random();
      for (const c of objs) if (c.d.built === 'corn' && !c.roasted && vlen(vsub(originOf(c), originOf(o))) < 0.65) { c.roastT = (c.roastT || 0) + dt; if (c.roastT > 12) { c.roasted = true; c.mesh = cornRoast; toast('🌽 Corn roasted! Tap it to eat', 1800); } } }
    if (o.d.built === 'sprouts' && !o.slot) { const p = originOf(o); o.slot = { x: p[0], y: p[1] + 0.02, z: p[2], crop: 'sprout', grow: 0, water: 1, bed: o.name, tray: true }; GARDEN.slots.push(o.slot); }
    if (o.slot && o.slot.tray) { const p = originOf(o); o.slot.x = p[0]; o.slot.y = p[1] + 0.02; o.slot.z = p[2]; o.slot.water = 1; } }
  if ((wlogT -= dt) < 0) { wlogT = 5; WLOG.push({ t: tSim, rain: L.rain, wind: WIND.now || 0, temp: weatherTemp(), sun: L.day }); if (WLOG.length > 240) WLOG.shift(); }
  // stream dams: stones in the stream back the water up behind them
  DAMS.length = 0; const stones = objs.filter(o => (o.d.built === 'pebble' || o.d.built === 'flatstone') && o.inWorld);
  for (const st of stones) { const p = originOf(st), s = streamNear(p[0], p[2]); if (!s || s.d > STREAM.w / 2) continue; let d = DAMS.find(q => Math.hypot(q.x - p[0], q.z - p[2]) < 2); if (!d) { d = { x: p[0], z: p[2], y: s.y + 0.32, n: 0 }; DAMS.push(d); } d.n += st.d.built === 'flatstone' ? 2 : 1; }
}
const DAMS = [];
const poolMesh = (() => { const g = new GB(); g.cyl(0, 0, 0, 1, 0.02, 20, [0.2, 0.35, 0.4], 34); return buildMesh(gl, g); })();
const sciM = m4();
EXTRA_DRAW.push((prog, shadow) => { if (shadow) return;
  for (const o of objs) { if (!o.d.built) continue; const p = originOf(o);
    if (o.d.built === 'campfire' && o.lit) { const fl = 2.4 + 0.4 * Math.sin(performance.now() / 60); m4trs(sciM, vadd(p, [0, 0.12, 0]), qFromYaw(performance.now() / 400), [fl, fl * 1.4, fl], [0, 0, 0]); drawMesh(prog, flameMesh, sciM); }
    if (o.d.built === 'wstation') { m4trs(sciM, vadd(p, [0, 1.35, 0]), qFromYaw(0.6 + Math.sin(performance.now() / 900) * 0.3 * (WIND.now || 0.2)), [1, 1, 1], [0, 0, 0]); drawMesh(prog, vaneMesh, sciM); }
    if (o.d.built === 'glass' && L.sun[1] > 0.1 && L.rain < 0.3 && !underRoof(p[0], p[2])) { const s = [-L.sun[0], 0, -L.sun[2]], ln = Math.hypot(s[0], s[2]) || 1; m4trs(sciM, vadd(p, [s[0] / ln * 0.1, 0.004, s[2] / ln * 0.1]), qFromYaw(Math.atan2(s[0], s[2])), [1, 1, 1], [0, 0, 0]); drawMesh(prog, rainbowMesh, sciM); } }
  for (const d of DAMS) { const lvl = Math.min(0.55, d.n * 0.05); if (lvl < 0.08) continue; const r = 1.2 + lvl * 3; m4trs(sciM, [d.x, d.y + lvl - 0.1, d.z], qFromYaw(0), [r, 1, r], [0, 0, 0]); drawMesh(prog, poolMesh, sciM); if (lvl >= 0.5 && Math.random() < 0.5) POWER.spray.push({ p: [d.x, d.y + lvl, d.z], v: [rr(-0.5, 0.5), 0.3, rr(-0.5, 0.5)], t: 0 }); } });
// ---- panels: experiment notes and the weather charts ----
const sp = document.createElement('div'); sp.hidden = true; sp.style.cssText = 'position:fixed;left:50%;top:max(64px,env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9;width:min(92vw,520px);background:rgba(28,22,16,.95);color:#f3ead8;padding:14px 16px;border-radius:14px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 10px 36px rgba(0,0,0,.5)'; document.body.appendChild(sp);
function sciPanel(title, text, canvasDraw) { sp.innerHTML = '<b></b><p style="margin:6px 0"></p><canvas width="480" height="200" style="width:100%;display:none;background:#1b1612;border-radius:8px"></canvas><button type="button">Close</button>'; sp.children[0].textContent = title; sp.children[1].textContent = text;
  const cv = sp.querySelector('canvas'); if (canvasDraw) { cv.style.display = 'block'; canvasDraw(cv.getContext('2d'), cv); } sp.querySelector('button').onclick = () => { sp.hidden = true; clearInterval(sp.iv); }; sp.hidden = false; clearInterval(sp.iv); if (canvasDraw) sp.iv = setInterval(() => canvasDraw(cv.getContext('2d'), cv), 500); }
function chart(ctx, cv, series, labels, cols, maxs) { ctx.clearRect(0, 0, cv.width, cv.height); ctx.font = '12px system-ui'; series.forEach((s, k) => { ctx.strokeStyle = cols[k]; ctx.lineWidth = 2; ctx.beginPath(); s.forEach((v, i) => { const x = 10 + i / Math.max(1, s.length - 1) * (cv.width - 20), y = cv.height - 20 - v / maxs[k] * (cv.height - 40); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.fillStyle = cols[k]; ctx.fillText(labels[k], 12 + k * 120, 16); }); }
function weatherPanel() { sciPanel('Weather station', 'Leo\'s readings, every 5 seconds: rain, wind and temperature.', (ctx, cv) => chart(ctx, cv, [WLOG.map(w => w.rain), WLOG.map(w => w.wind), WLOG.map(w => w.temp)], ['Rain', 'Wind', `Temp ${weatherTemp().toFixed(0)}°C`], ['#6fa8dc', '#b4d47a', '#f0a050'], [1, 1.5, 40])); }
function heatTest() { const t0 = performance.now(); sciPanel('Which pot heats fastest?', 'Three pots of water in the sun: a black clay pot, a brass pot and a plain clay pot. Dark colours soak up more sunlight; metal passes heat in fast; plain clay stays coolest (it even sweats a little).',
  (ctx, cv) => { const s = Math.min(30, (performance.now() - t0) / 1000), k = Math.max(0.3, L.day), N = Math.ceil(s * 3) + 1, f = (r) => Array.from({ length: N }, (_, i) => 25 + 30 * k * (1 - Math.exp(-i / 3 * r))); chart(ctx, cv, [f(0.16), f(0.11), f(0.06)], ['Black pot', 'Brass pot', 'Clay pot'], ['#888', '#e0b040', '#c07050'], [60, 60, 60]); }); }
function scienceTools(mk) { mk('🛁 Float or sink?', floatTest); mk('🌡 Which pot heats fastest?', heatTest); mk('🌈 Rainbow: place a Glass of water in the sun', () => toast('Pick "Glass of water" and set it in a sunny spot', 1800)); mk('📊 Weather charts', weatherPanel); }
TABS.splice(TABS.indexOf('Paint'), 0, 'Science');
