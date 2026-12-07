// ---------- Creatures of the hill: hopping birds, crows, pigeons, parrots, kingfisher, hens and rooster, owl, bats,
// butterflies, moths, bees, ants, snails, geckos, frogs, cows, goats and squirrels — each with its own day, place and habits ----------
if (S.critters == null) S.critters = 2;
const CR = { t: 0, wet: 0, lastHour: null, all: [], buzz: null };
const crN = n => S.critters === 0 ? 0 : S.critters === 1 || S.quality === 'low' ? Math.ceil(n / 2) : n;
const crMk = f => { const g = new GB(); f(g); return buildMesh(gl, g); };
// ---- meshes ----
function birdMeshes(o) { const s = o.s, P = M.WOOL;
  const body = crMk(g => { g.ell(0, 0, 0, 0.05 * s, 0.046 * s, 0.085 * s, o.body, P, 10); g.ell(0, -0.014 * s, -0.01 * s, 0.043 * s, 0.032 * s, 0.062 * s, o.belly, P, 10);
    g.ell(0, 0.048 * s, -0.072 * s, 0.036 * s, 0.036 * s, 0.036 * s, o.head, P, 10); g.ell(0, 0.044 * s, -0.11 * s, 0.009 * s, 0.009 * s, (o.beakL || 0.022) * s, o.beak, M.PAINT, 6);
    for (const x of [-1, 1]) { g.ell(x * 0.024 * s, 0.056 * s, -0.088 * s, 0.006 * s, 0.006 * s, 0.004 * s, o.eye || [0.02, 0.02, 0.02], M.PAINT, 6); g.cyl(x * 0.018 * s, -0.085 * s, 0.01 * s, 0.004 * s, 0.05 * s, 5, o.leg || [0.55, 0.4, 0.25], M.PAINT); }
    g.box(0, 0.008 * s, (0.08 + (o.tailL || 0.05) / 2) * s, 0.042 * s, 0.008 * s, (o.tailL || 0.05) * s, o.tail || o.body, P, { rx: -0.25 });
    if (o.comb) { g.ell(0, 0.09 * s, -0.07 * s, 0.008 * s, 0.022 * s, 0.03 * s, o.comb, M.PAINT, 8); g.ell(0, 0.02 * s, -0.098 * s, 0.007 * s, 0.016 * s, 0.01 * s, o.comb, M.PAINT, 6); }
    if (o.patch) g.ell(0, 0.05 * s, -0.09 * s, 0.03 * s, 0.012 * s, 0.012 * s, o.patch, M.PAINT, 6); });
  const wing = sx => crMk(g => { g.ell(sx * 0.045 * s, 0, 0.012 * s, 0.05 * s, 0.009 * s, 0.07 * s, o.wing || o.body, P, 8); if (o.wpatch) g.ell(sx * 0.06 * s, 0.004 * s, 0.03 * s, 0.025 * s, 0.006 * s, 0.025 * s, o.wpatch, P, 6); });
  return { body, wl: wing(-1), wr: wing(1), s }; }
const BIRDS = {
  sparrow: birdMeshes({ s: 0.75, body: [0.45, 0.31, 0.18], belly: [0.78, 0.72, 0.6], head: [0.36, 0.26, 0.17], beak: [0.25, 0.2, 0.15], wing: [0.5, 0.35, 0.2], wpatch: [0.9, 0.86, 0.75], patch: [0.1, 0.08, 0.07] }),
  myna: birdMeshes({ s: 1.0, body: [0.34, 0.22, 0.13], belly: [0.4, 0.27, 0.16], head: [0.06, 0.05, 0.05], beak: [0.95, 0.78, 0.12], leg: [0.95, 0.78, 0.12], wing: [0.3, 0.19, 0.11], wpatch: [0.92, 0.92, 0.9], patch: [0.95, 0.78, 0.12] }),
  crow: birdMeshes({ s: 1.35, body: [0.07, 0.07, 0.08], belly: [0.09, 0.09, 0.1], head: [0.05, 0.05, 0.06], beak: [0.04, 0.04, 0.04], beakL: 0.035, leg: [0.05, 0.05, 0.05], tailL: 0.08, patch: [0.32, 0.32, 0.34] }),
  pigeon: birdMeshes({ s: 1.15, body: [0.45, 0.48, 0.55], belly: [0.5, 0.52, 0.58], head: [0.38, 0.4, 0.47], beak: [0.3, 0.27, 0.25], leg: [0.75, 0.3, 0.3], wing: [0.52, 0.55, 0.62], wpatch: [0.2, 0.2, 0.24], patch: [0.25, 0.45, 0.4] }),
  parrot: birdMeshes({ s: 1.05, body: [0.2, 0.62, 0.18], belly: [0.4, 0.75, 0.25], head: [0.25, 0.66, 0.2], beak: [0.85, 0.12, 0.08], beakL: 0.02, tail: [0.18, 0.55, 0.3], tailL: 0.16, eye: [0.9, 0.85, 0.5], patch: [0.1, 0.1, 0.1] }),
  kingfisher: birdMeshes({ s: 0.95, body: [0.08, 0.42, 0.75], belly: [0.85, 0.45, 0.15], head: [0.1, 0.38, 0.7], beak: [0.1, 0.08, 0.08], beakL: 0.045, leg: [0.85, 0.25, 0.15], wing: [0.05, 0.5, 0.85], patch: [0.95, 0.95, 0.95] }),
  hen: birdMeshes({ s: 2.6, body: [0.62, 0.38, 0.18], belly: [0.7, 0.45, 0.22], head: [0.6, 0.36, 0.16], beak: [0.85, 0.65, 0.2], leg: [0.85, 0.65, 0.2], comb: [0.8, 0.12, 0.1], tailL: 0.05 }),
  rooster: birdMeshes({ s: 3.0, body: [0.65, 0.22, 0.08], belly: [0.15, 0.12, 0.1], head: [0.85, 0.45, 0.12], beak: [0.85, 0.65, 0.2], leg: [0.85, 0.65, 0.2], comb: [0.85, 0.08, 0.06], tail: [0.08, 0.18, 0.12], tailL: 0.13, wing: [0.55, 0.2, 0.08] }) };
const OWL = crMk(g => { g.ell(0, 0, 0, 0.11, 0.15, 0.1, [0.45, 0.32, 0.2], M.WOOL, 12); g.ell(0, 0.15, -0.01, 0.1, 0.09, 0.09, [0.5, 0.37, 0.24], M.WOOL, 12); g.ell(0, 0.15, -0.075, 0.075, 0.06, 0.02, [0.85, 0.76, 0.6], M.WOOL, 10);
  for (const x of [-1, 1]) { g.ell(x * 0.032, 0.16, -0.09, 0.022, 0.022, 0.008, [0.95, 0.7, 0.1], M.PAINT, 8); g.ell(x * 0.032, 0.16, -0.097, 0.01, 0.01, 0.004, [0.02, 0.02, 0.02], M.PAINT, 6); g.ell(x * 0.06, 0.24, 0, 0.018, 0.035, 0.015, [0.4, 0.28, 0.18], M.WOOL, 6); }
  g.ell(0, 0.135, -0.1, 0.01, 0.014, 0.012, [0.35, 0.3, 0.2], M.PAINT, 6); g.ell(0, -0.04, -0.06, 0.07, 0.08, 0.03, [0.82, 0.74, 0.58], M.WOOL, 10); });
const BAT = crMk(g => { g.ell(0, 0, 0, 0.025, 0.022, 0.05, [0.12, 0.09, 0.08], M.WOOL, 8); for (const s of [-1, 1]) { g.tri([s * 0.02, 0, -0.02], [s * 0.16, 0.02, -0.03], [s * 0.14, 0, 0.04], [0.15, 0.11, 0.1], M.SHEET); g.tri([s * 0.02, 0, -0.02], [s * 0.14, 0, 0.04], [s * 0.04, 0, 0.05], [0.15, 0.11, 0.1], M.SHEET); } });
const BFLY_W = crMk(g => { for (const s of [-1, 1]) { g.tri([0, 0, 0.015], [s * 0.055, 0.004, 0.05], [s * 0.06, 0.003, -0.012], [1, 1, 1], M.SHEET); g.tri([0, 0, -0.004], [s * 0.042, 0.003, -0.012], [s * 0.03, 0.002, -0.048], [1, 1, 1], M.SHEET); } });
const BFLY_B = crMk(g => { g.ell(0, 0, 0, 0.006, 0.006, 0.03, [0.06, 0.05, 0.04], M.DARK, 6); });
const MOTH = crMk(g => { for (const s of [-1, 1]) g.tri([0, 0, 0.012], [s * 0.032, 0.002, 0.018], [s * 0.026, 0.002, -0.02], [0.72, 0.66, 0.55], M.SHEET); g.ell(0, 0, 0, 0.005, 0.005, 0.016, [0.4, 0.34, 0.28], M.WOOL, 5); });
const BEE = crMk(g => { g.ell(0, 0, 0, 0.009, 0.009, 0.016, [0.95, 0.7, 0.1], M.PAINT, 8); for (const z of [-0.004, 0.006]) g.ell(0, 0, z, 0.0095, 0.0095, 0.0025, [0.05, 0.04, 0.03], M.PAINT, 8); g.ell(0, 0, -0.016, 0.006, 0.006, 0.006, [0.08, 0.06, 0.05], M.PAINT, 6);
  for (const s of [-1, 1]) g.tri([0, 0.008, 0], [s * 0.02, 0.014, 0.004], [s * 0.016, 0.012, -0.008], [0.9, 0.95, 1], M.SHEET); });
const ANT = crMk(g => { for (const z of [-0.004, 0, 0.005]) g.ell(0, 0, z, 0.0016, 0.0016, 0.0022, [0.06, 0.04, 0.03], M.PAINT, 5); });
const SNAIL = crMk(g => { g.ell(0, 0.012, 0.004, 0.016, 0.016, 0.016, [0.55, 0.36, 0.18], M.CLAY, 10); g.ell(0.002, 0.012, 0.004, 0.009, 0.009, 0.017, [0.4, 0.24, 0.12], M.CLAY, 8); g.ell(0, 0.003, -0.012, 0.007, 0.005, 0.022, [0.55, 0.52, 0.45], M.PAINT, 8);
  for (const s of [-1, 1]) g.cyl(s * 0.003, 0.005, -0.03, 0.0012, 0.012, 4, [0.5, 0.47, 0.4], M.PAINT, { rx: -0.5 }); });
const GECKO = crMk(g => { g.ell(0, 0, 0, 0.012, 0.006, 0.035, [0.72, 0.62, 0.48], M.PAINT, 8); g.ell(0, 0, -0.04, 0.009, 0.006, 0.013, [0.72, 0.62, 0.48], M.PAINT, 8); g.ell(0, 0, 0.06, 0.005, 0.004, 0.035, [0.68, 0.58, 0.45], M.PAINT, 6);
  for (const [x, z] of [[-1, -0.02], [1, -0.02], [-1, 0.022], [1, 0.022]]) g.ell(x * 0.017, 0, z, 0.009, 0.002, 0.003, [0.7, 0.6, 0.46], M.PAINT, 5); for (const x of [-1, 1]) g.ell(x * 0.006, 0.004, -0.046, 0.0025, 0.0025, 0.0025, [0.05, 0.05, 0.05], M.PAINT, 5); });
const FROG = crMk(g => { g.ell(0, 0.02, 0, 0.032, 0.02, 0.04, [0.32, 0.42, 0.15], M.PAINT, 10); g.ell(0, 0.012, 0.005, 0.028, 0.012, 0.034, [0.75, 0.72, 0.5], M.PAINT, 8);
  for (const x of [-1, 1]) { g.ell(x * 0.014, 0.038, -0.022, 0.008, 0.008, 0.008, [0.35, 0.45, 0.16], M.PAINT, 6); g.ell(x * 0.014, 0.042, -0.026, 0.004, 0.004, 0.003, [0.02, 0.02, 0.02], M.PAINT, 5); g.ell(x * 0.03, 0.012, 0.02, 0.012, 0.01, 0.025, [0.3, 0.4, 0.14], M.PAINT, 6); } });
function quadMeshes(o) { const s = o.s, P = M.WOOL;
  const body = crMk(g => { g.ell(0, 0, 0, 0.3 * s, 0.3 * s, 0.62 * s, o.c, P, 14); if (o.hump) g.ell(0, 0.2 * s, -0.42 * s, 0.16 * s, 0.14 * s, 0.16 * s, o.c2 || o.c, P, 10); if (o.spot) { g.ell(0.12 * s, 0.12 * s, 0.1 * s, 0.2 * s, 0.18 * s, 0.25 * s, o.spot, P, 10); }
    g.cyl(0, -0.05 * s, 0.6 * s, 0.025 * s, 0.4 * s, 6, o.c2 || o.c, P, { rx: 2.6 }); if (o.bell) g.ell(0, -0.3 * s, -0.56 * s, 0.05, 0.06, 0.05, [0.75, 0.55, 0.2], M.METAL, 8); });
  const head = crMk(g => { g.ell(0, 0, -0.14 * s, 0.13 * s, 0.14 * s, 0.22 * s, o.c, P, 12); g.ell(0, -0.05 * s, -0.32 * s, 0.09 * s, 0.08 * s, 0.08 * s, o.muzzle || o.c, P, 10);
    for (const x of [-1, 1]) { g.ell(x * 0.07 * s, 0.04 * s, -0.24 * s, 0.022 * s, 0.022 * s, 0.012 * s, [0.03, 0.02, 0.02], M.PAINT, 6); g.ell(x * 0.15 * s, 0.05 * s, -0.08 * s, 0.09 * s, 0.03 * s, 0.05 * s, o.c, P, 8, { rz: x * 0.3 });
      if (o.horn) g.cyl(x * 0.06 * s, 0.1 * s, -0.08 * s, 0.022 * s, o.horn * s, 6, [0.85, 0.8, 0.7], M.PAINT, { r2: 0.008 * s, rz: -x * 0.5, rx: 0.3 }); }
    if (o.beard) g.ell(0, -0.16 * s, -0.3 * s, 0.03 * s, 0.08 * s, 0.03 * s, o.beard, P, 6); });
  const leg = crMk(g => { g.cyl(0, -0.5 * s, 0, 0.05 * s, 0.5 * s, 8, o.legC || o.c, P, { r2: 0.07 * s }); g.cyl(0, -0.53 * s, 0, 0.055 * s, 0.04 * s, 8, [0.15, 0.12, 0.1], M.PAINT); });
  return { body, head, leg, s, h: o.h }; }
const COW = quadMeshes({ s: 1, h: 0.65, c: [0.86, 0.84, 0.8], c2: [0.75, 0.73, 0.7], hump: true, horn: 0.18, muzzle: [0.55, 0.5, 0.48], bell: true });
const CALF = quadMeshes({ s: 0.55, h: 0.65, c: [0.6, 0.4, 0.24], muzzle: [0.75, 0.65, 0.55] });
const GOATB = quadMeshes({ s: 0.42, h: 0.65, c: [0.12, 0.1, 0.09], horn: 0.22, beard: [0.1, 0.09, 0.08], muzzle: [0.18, 0.15, 0.13] });
const GOATW = quadMeshes({ s: 0.42, h: 0.65, c: [0.9, 0.88, 0.84], spot: [0.55, 0.35, 0.2], horn: 0.2, beard: [0.85, 0.83, 0.8] });
const SQRL = crMk(g => { g.ell(0, 0, 0, 0.028, 0.03, 0.07, [0.48, 0.42, 0.36], M.WOOL, 10); for (const x of [-0.012, 0, 0.012]) g.box(x, 0.028, 0, 0.005, 0.004, 0.11, x ? [0.92, 0.9, 0.85] : [0.2, 0.15, 0.12], M.PAINT);
  g.ell(0, 0.02, -0.07, 0.022, 0.022, 0.028, [0.5, 0.44, 0.38], M.WOOL, 8); for (const x of [-1, 1]) g.ell(x * 0.01, 0.03, -0.09, 0.004, 0.004, 0.003, [0.02, 0.02, 0.02], M.PAINT, 5);
  for (let i = 0; i < 5; i++) { const t = i / 4; g.ell(0, 0.02 + t * 0.09, 0.08 + Math.sin(t * 2.2) * 0.05, 0.022, 0.026, 0.026, [0.45, 0.4, 0.34], M.WOOL, 8); } });
// ---- places ----
const CR_P = {};
function crPlaces() {
  const cy = groundAt(0, 0, 1.5); CR_P.court = [0.6, cy, -1.2]; CR_P.garden = [-6, GY, 15.6]; CR_P.garden2 = [8, GY, 15.8];
  CR_P.eaves = EAVE.filter((e, i) => i % 7 === 0).slice(0, 24); CR_P.ridge = []; for (let x = -7; x <= 7; x += 3.5) { CR_P.ridge.push([x, roofH(x, 6.3) + 0.04, 6.3], [x, roofH(x, -6.3) + 0.04, -6.3]); }
  const wc = byName.wellcrank; if (wc) CR_P.ridge.push([wc.body.position.x, wc.body.position.y + 0.25, wc.body.position.z]);
  CR_P.crowns = []; for (let i = 0; i < CROWNS.length; i += 8) { const x = CROWNS[i], y = CROWNS[i + 1], z = CROWNS[i + 2], R = CROWNS[i + 3], d = Math.hypot(x, z); if (d > 12 && d < 60 && R > 1.2 && R < 5) CR_P.crowns.push([x, y + R * 0.75, z, R]); }
  CR_P.crowns.sort((a, b) => Math.hypot(a[0], a[2]) - Math.hypot(b[0], b[2])); CR_P.crowns = CR_P.crowns.slice(0, 10);
  CR_P.shed = [17, 0, -11]; CR_P.shed[1] = TH(17, -11); CR_P.pasture = [22, 0, -17]; CR_P.pasture[1] = TH(22, -17);
  CR_P.stream = STREAM_PTS.filter((p, i) => i % 6 === 3).map(p => [p[0], TH(p[0], p[1]), p[1]]).filter(p => Math.hypot(p[0], p[2]) < 90).slice(0, 14);
  CR_P.lamps = objs.filter(o => /^wlamp|lantern|^brasslamp|l_candle|h_lamp|gl_lamp/.test(o.name)).slice(0, 18);
}
// ---- helpers ----
const crR = new CANNON.RaycastResult();
function crClear(a, b) { crR.reset(); world.raycastClosest(new Vec3(a[0], a[1] + 0.5, a[2]), new Vec3(b[0], b[1] + 0.5, b[2]), { skipBackfaces: false, collisionFilterMask: G.STATIC | G.FURN }, crR); return !crR.hasHit; }
function crNear(p, r) { const dL = Math.hypot(PL.p[0] - p[0], PL.p[2] - p[2]) < r && Math.abs(PL.p[1] - p[1]) < 2.5, dT = typeof TEO !== 'undefined' && TEO.inited && Math.hypot(TEO.p[0] - p[0], TEO.p[2] - p[2]) < r * 1.1 && Math.abs(TEO.p[1] - p[1]) < 2; return dL || dT; }
function crArc(a, b, k, h) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * PI) * h, a[2] + (b[2] - a[2]) * k]; }
const crAud = (d, v) => AUD.ctx && S.sound ? v * clamp(1 - d / 40, 0, 1) : 0;
function crSnd(kind, p) { const d = Math.hypot(p[0] - cam.pos[0], p[2] - cam.pos[2]), ctx = AUD.ctx; if (!ctx || !S.sound || d > 45) return; const v = clamp(1 - d / 45, 0.05, 1);
  const saw = (f0, f1, dur, vol, when = 0, type = 'sawtooth', fc = 1500) => { const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.type = 'lowpass'; f.frequency.value = fc; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(f); f.connect(g); g.connect(AUD.master); o.start(t); o.stop(t + dur + 0.05); };
  if (kind === 'caw') { saw(620, 470, 0.22, 0.05); saw(600, 450, 0.22, 0.045, 0.3); }
  else if (kind === 'coo') { saw(420, 380, 0.25, 0.03, 0, 'sine', 800); saw(380, 360, 0.4, 0.03, 0.3, 'sine', 800); }
  else if (kind === 'squawk') { for (let i = 0; i < 3; i++) saw(2100, 1500, 0.08, 0.03, i * 0.11, 'sawtooth', 3500); }
  else if (kind === 'trill') { for (let i = 0; i < 6; i++) saw(3800, 3400, 0.05, 0.015, i * 0.06, 'sine', 6000); }
  else if (kind === 'myna') { for (let i = 0; i < 4; i++) saw(1200 + Math.random() * 1600, 900 + Math.random() * 1500, 0.09, 0.02, i * 0.13, 'sine', 5000); }
  else if (kind === 'cluck') { for (let i = 0; i < 3; i++) saw(420, 300, 0.07, 0.03, i * 0.16, 'sawtooth', 1200); }
  else if (kind === 'rooster') { saw(700, 900, 0.25, 0.06, 0, 'sawtooth', 2500); saw(900, 950, 0.2, 0.06, 0.28); saw(950, 1000, 0.25, 0.06, 0.5); saw(1050, 700, 0.7, 0.06, 0.78, 'sawtooth', 2500); }
  else if (kind === 'hoot') { saw(390, 360, 0.35, 0.05, 0, 'sine', 600); saw(370, 340, 0.6, 0.05, 0.55, 'sine', 600); }
  else if (kind === 'moo') { saw(160, 120, 1.3, 0.07, 0, 'sawtooth', 500); }
  else if (kind === 'bleat') { for (let i = 0; i < 5; i++) saw(520, 480, 0.08, 0.035, i * 0.08, 'sawtooth', 1800); }
  else if (kind === 'bell') { tone(1180, 0.03 * v, 0.4); tone(1770, 0.015 * v, 0.3); }
  else if (kind === 'squirrel') { for (let i = 0; i < 5; i++) saw(5200, 4600, 0.03, 0.012, i * 0.09, 'sine', 8000); }
  else if (kind === 'gecko') { for (let i = 0; i < 5; i++) saw(2600, 2500, 0.02, 0.02, i * 0.12, 'square', 4000); } }
const CRM = new Float32Array(16), CRM2 = new Float32Array(16);
function crBird(prog, B, p, yaw, flap, pitch = 0) { const root = lmat(p, -yaw, pitch, 0); drawMesh(prog, B.body, root); const a = flap == null ? 0.08 : flap;
  drawMesh(prog, B.wl, lmul(root, lmat([-0.03 * B.s, 0.02 * B.s, 0], 0, 0, -a))); drawMesh(prog, B.wr, lmul(root, lmat([0.03 * B.s, 0.02 * B.s, 0], 0, 0, a))); }
// ---- populations ----
let CRT = null;
function crInit() { crPlaces(); srand(9090); const T = {};
  const groundFlock = (type, home, n, rad, perchSet) => ({ type, home, rad, perch: perchSet, m: Array.from({ length: crN(n) }, () => { const a = rr(0, TAU), r = rr(0, rad); const p = [home[0] + Math.cos(a) * r, home[1], home[2] + Math.sin(a) * r]; return { p, yaw: rr(0, TAU), st: 'ground', t: rr(0, 2), hop: 0, from: p, to: p, peck: 0 }; }) });
  T.flocks = [groundFlock('sparrow', CR_P.court, 6, 1.6, 'eaves'), groundFlock('myna', CR_P.garden, 4, 2.5, 'crowns'), groundFlock('sparrow', CR_P.garden2, 5, 2.2, 'crowns')];
  T.perched = []; const perch = (type, set, n, snd) => { for (let i = 0; i < crN(n); i++) { const P = CR_P[set]; if (!P.length) continue; const q = P[(i * 5 + 3) % P.length]; T.perched.push({ type, set, p: q.slice(0, 3), from: q.slice(0, 3), to: q.slice(0, 3), st: 'perch', t: rr(0, 6), yaw: rr(0, TAU), snd, k: 0 }); } };
  perch('crow', 'ridge', 3, 'caw'); perch('pigeon', 'eaves', 4, 'coo'); perch('parrot', 'crowns', 5, 'squawk');
  T.king = CR_P.stream.length ? { home: vadd(CR_P.stream[3 % CR_P.stream.length], [1.8, 0.6, 0]), st: 'perch', t: rr(5, 15), k: 0, p: null } : null; if (T.king) T.king.p = T.king.home.slice();
  T.hens = Array.from({ length: crN(4) }, (_, i) => { const p = vadd(CR_P.shed, [rr(-3, 3), 0, rr(-3, 3)]); p[1] = TH(p[0], p[2]); return { type: i ? 'hen' : 'rooster', p, yaw: rr(0, TAU), tgt: p.slice(), t: rr(0, 3), peck: 0, run: 0 }; });
  T.owl = { p: [BANYAN.x + 4.5, BANYAN.y + 6.5, BANYAN.z + 2], yaw: 0.5, look: 0, t: 10 };
  T.bats = Array.from({ length: crN(6) }, (_, i) => ({ c: i < 4 ? [0, 7.5, 0] : [BANYAN.x, BANYAN.y + 9, BANYAN.z], r: rr(3, 7), ph: rr(0, TAU), sp: rr(1.6, 2.4) * (i % 2 ? 1 : -1), h: rr(-1, 1.5) }));
  const flowerSpots = [...FLIES.map(f => f.home), ...Array.from({ length: 6 }, () => { const x = BANYAN.x + rr(-18, 18), z = BANYAN.z + rr(-18, 18); return [x, TH(x, z) + 0.35, z]; })];
  const BCOL = [[0.98, 0.85, 0.2], [0.95, 0.55, 0.12], [0.3, 0.55, 0.95], [0.95, 0.95, 0.92], [0.85, 0.3, 0.55], [0.4, 0.8, 0.95]];
  T.bfly = Array.from({ length: crN(14) }, (_, i) => { const h = flowerSpots[i % flowerSpots.length]; return { home: h.slice(), p: vadd(h, [rr(-1, 1), rr(0.2, 0.8), rr(-1, 1)]), v: [0, 0, 0], st: 'fly', t: rr(0, 4), f: rr(0, TAU), col: BCOL[i % BCOL.length], yaw: 0 }; });
  T.bees = Array.from({ length: crN(8) }, (_, i) => { const h = flowerSpots[i % Math.min(10, flowerSpots.length)]; return { home: h.slice(), p: h.slice(), ph: rr(0, TAU), tgt: h.slice(), t: 0 }; });
  T.moths = []; for (const o of CR_P.lamps) for (let k = 0; k < (S.critters === 2 ? 2 : 1); k++) T.moths.push({ o, ph: rr(0, TAU), r: rr(0.12, 0.3), sp: rr(3, 6) * (k ? -1 : 1), h: rr(-0.1, 0.15) });
  const kc = byName.k_counterA; if (kc) { const b = kc.body.position, y = groundAt(b.x + 0.7, b.z, b.y + 0.2); T.ants = { a: [b.x + 0.7, y + 0.002, b.z - 0.8], b: [b.x + 0.7, y + 0.002, b.z + 0.9], n: crN(22) }; }
  T.snails = Array.from({ length: crN(6) }, (_, i) => { const p = i < 3 ? [rr(-3.3, 3.3), 0, i % 2 ? 3.35 : -3.35] : [rr(-14, 14), 0, 13.7]; p[1] = i < 3 ? groundAt(p[0], p[2], 1.5) : GY; return { p, yaw: rr(0, TAU) }; });
  T.geckos = []; for (const o of CR_P.lamps.filter(o => /^wlamp/.test(o.name)).slice(0, crN(5))) { const q = o.body.position; let best = null;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { crR.reset(); world.raycastClosest(new Vec3(q.x, q.y - 0.35, q.z), new Vec3(q.x + d[0] * 0.6, q.y - 0.35, q.z + d[1] * 0.6), { collisionFilterMask: G.STATIC }, crR); if (crR.hasHit && (!best || crR.distance < best.d)) best = { d: crR.distance, p: [crR.hitPointWorld.x, crR.hitPointWorld.y, crR.hitPointWorld.z], n: [crR.hitNormalWorld.x, 0, crR.hitNormalWorld.z] }; }
    if (best) T.geckos.push({ base: vadd(best.p, vsc(best.n, 0.006)), n: best.n, off: [rr(-0.25, 0.25), rr(-0.2, 0.1)], t: rr(0, 5), dart: 0 }); }
  T.frogs = Array.from({ length: crN(8) }, (_, i) => { const s = CR_P.stream[(i * 3 + 1) % Math.max(1, CR_P.stream.length)] || [0, 0, 20], side = i % 2 ? 1 : -1; const p = vadd(s, [side * (STREAM.w * 0.5 + 0.25), 0.0, rr(-1, 1)]); p[1] = TH(p[0], p[2]); return { p, yaw: rr(0, TAU), jump: -1, from: p, to: p }; });
  const quad = (mesh, home, rad, snd) => { const p = vadd(home, [rr(-rad, rad) * 0.5, 0, rr(-rad, rad) * 0.5]); p[1] = TH(p[0], p[2]); return { mesh, home, rad, p, yaw: rr(0, TAU), tgt: p.slice(), st: 'graze', t: rr(2, 8), ph: 0, head: 0.5, snd, lie: 0 }; };
  T.herd = [quad(COW, CR_P.pasture, 6, 'moo'), quad(CALF, CR_P.pasture, 5, 'moo'), quad(GOATB, CR_P.pasture, 7, 'bleat'), quad(GOATW, CR_P.pasture, 7, 'bleat')].slice(0, S.critters === 1 ? 2 : 4);
  const sq = []; { crR.reset(); const y = BANYAN.y + 1.5; world.raycastClosest(new Vec3(BANYAN.x + 8, y, BANYAN.z), new Vec3(BANYAN.x, y, BANYAN.z), { collisionFilterMask: G.STATIC }, crR); const R = crR.hasHit ? 8 - crR.distance + 0.03 : 1.6; sq.push({ c: [BANYAN.x, BANYAN.y, BANYAN.z], R, a: 0.4, h: 1.5, st: 'trunk', t: 2, v: 0, gp: null }); }
  const c0 = CR_P.crowns[0]; if (c0) sq.push({ c: [c0[0], TH(c0[0], c0[2]), c0[2]], R: 0.28, a: 2, h: 1.2, st: 'trunk', t: 3, v: 0, gp: null }); T.sq = sq.slice(0, crN(2));
  CRT = T; }
// ---- per frame ----
function crTick(dt) {
  if (S.critters === 0) return; if (!CRT) { if (!started) return; crInit(); } CR.t += dt; const T = CRT, t = CR.t, h = S.time, day = h > 6 && h < 18.4, dusk = h > 18.2 && h < 20.5, night = h > 19.5 || h < 5.6, rain = (L.rain || 0) > 0.3;
  CR.wet = rain ? 1 : Math.max(0, CR.wet - dt / 240); const shelter = rain || (L.rain || 0) > 0.15;
  // dawn rooster
  const hr = Math.floor(h * 2) / 2; if (CR.lastHour !== null && hr !== CR.lastHour && h > 5.8 && h < 8 && T.hens.length) { crSnd('rooster', T.hens[0].p); } CR.lastHour = hr;
  // ground birds: hop and peck, flee to roofs or trees, come back later
  for (const F of T.flocks) { const spooked = F.m.some(b => b.st === 'ground' && crNear(b.p, 2.6));
    for (const b of F.m) { b.t -= dt;
      if (b.st === 'ground') { if (spooked || shelter || !day) { const P = CR_P[F.perch]; const q = P.length ? P[Math.floor(Math.random() * P.length)] : vadd(F.home, [0, 6, 0]); b.from = b.p.slice(); b.to = q.slice(0, 3); b.st = 'flyaway'; b.k = 0; if (Math.random() < 0.3) crSnd(F.type === 'myna' ? 'myna' : 'trill', b.p); continue; }
        if (b.hop > 0) { b.hop -= dt * 3.5; const k = 1 - Math.max(0, b.hop); b.p = crArc(b.from, b.to, k, 0.05); } else if (b.t < 0) { b.t = rr(0.4, 1.6); if (Math.random() < 0.6) { const a = rr(0, TAU), r = rr(0.15, 0.4); let to = vadd(b.p, [Math.cos(a) * r, 0, Math.sin(a) * r]); if (Math.hypot(to[0] - F.home[0], to[2] - F.home[2]) > F.rad) to = vadd(b.p, vsc(vsub(F.home, b.p), 0.2)); to[1] = F.home[1]; b.from = b.p.slice(); b.to = to; b.hop = 1; b.yaw = Math.atan2(to[0] - b.p[0], -(to[2] - b.p[2])); } else b.peck = 0.5; }
        b.peck = Math.max(0, b.peck - dt); }
      else if (b.st === 'flyaway' || b.st === 'flyback') { b.k += dt / (Math.hypot(b.to[0] - b.from[0], b.to[2] - b.from[2]) / 5 + 0.6); b.p = crArc(b.from, b.to, Math.min(1, b.k), 1.5); b.yaw = Math.atan2(b.to[0] - b.from[0], -(b.to[2] - b.from[2]));
        if (b.k >= 1) { if (b.st === 'flyaway') { b.st = 'perch'; b.t = rr(8, 20); } else { b.st = 'ground'; b.t = rr(0.5, 2); } } }
      else if (b.st === 'perch') { if (b.t < 0 && day && !shelter && !crNear(F.home, 3.5)) { b.from = b.p.slice(); const a = rr(0, TAU), r = rr(0, F.rad); b.to = [F.home[0] + Math.cos(a) * r, F.home[1], F.home[2] + Math.sin(a) * r]; b.st = 'flyback'; b.k = 0; } } } }
  // crows, pigeons, parrots on perches: call now and then, flee when Leo is close, parrots hop between trees
  for (const b of T.perched) { b.t -= dt; if (b.type === 'parrot' && (!day || shelter)) { /* tucked in the leaves */ }
    if (b.st === 'perch') { if (b.t < 0 || crNear(b.p, b.type === 'crow' ? 3.5 : 2.5)) { const P = CR_P[b.set]; if (b.t < 0 && Math.random() < 0.5 && (day || b.type === 'pigeon')) crSnd(b.snd, b.p);
        if (crNear(b.p, 3.5) || (b.type === 'parrot' && Math.random() < 0.35)) { const q = P[Math.floor(Math.random() * P.length)]; b.from = b.p.slice(); b.to = q.slice(0, 3); b.st = 'fly'; b.k = 0; if (b.type === 'parrot') crSnd('squawk', b.p); }
        b.t = rr(6, 20); } if (Math.random() < dt * 0.3) b.yaw += rr(-1, 1); }
    else { b.k += dt / (Math.hypot(b.to[0] - b.from[0], b.to[2] - b.from[2]) / 7 + 0.8); b.p = crArc(b.from, b.to, Math.min(1, b.k), 2.5); b.yaw = Math.atan2(b.to[0] - b.from[0], -(b.to[2] - b.from[2])); if (b.k >= 1) { b.st = 'perch'; b.t = rr(6, 18); } } }
  // kingfisher: waits on its perch, dives into the stream, flies back
  if (T.king) { const K = T.king; K.t -= dt; if (K.st === 'perch' && K.t < 0 && day) { K.st = 'dive'; K.k = 0; K.from = K.home.slice(); K.to = vadd(K.home, [-1.8 + rr(-0.5, 0.5), -0.55, rr(-1, 1)]); crSnd('trill', K.p); }
    if (K.st === 'dive') { K.k += dt * 1.6; K.p = crArc(K.from, K.to, Math.min(1, K.k), -0.2); if (K.k >= 1) { splash(K.p[0], K.p[2]); puff(K.p, 6, 0.6); K.st = 'back'; K.k = 0; } }
    if (K.st === 'back') { K.k += dt * 0.9; K.p = crArc(K.to, K.home, Math.min(1, K.k), 0.8); if (K.k >= 1) { K.st = 'perch'; K.t = rr(15, 35); } } }
  // hens and rooster: wander and peck near the shed, scatter from Teo
  for (const c of T.hens) { c.t -= dt; const scared = crNear(c.p, 1.8); if (scared && c.run <= 0) { c.run = 1.2; const a = Math.atan2(c.p[2] - PL.p[2], c.p[0] - PL.p[0]) + rr(-0.6, 0.6); c.tgt = vadd(c.p, [Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5]); if (Math.random() < 0.5) crSnd('cluck', c.p); }
    c.run -= dt; if (c.t < 0 && c.run <= 0) { c.t = rr(2, 6); if (Math.random() < 0.6) { const q = vadd(CR_P.shed, [rr(-4, 4), 0, rr(-4, 4)]); if (crClear(c.p, q)) c.tgt = q; } else c.peck = 1.5; if (Math.random() < 0.15) crSnd(c.type === 'rooster' && h < 9 ? 'rooster' : 'cluck', c.p); }
    const d = vsub(c.tgt, c.p), L2 = Math.hypot(d[0], d[2]); if (L2 > 0.05) { const sp = (c.run > 0 ? 2.2 : 0.45) * dt; c.p[0] += d[0] / L2 * Math.min(sp, L2); c.p[2] += d[2] / L2 * Math.min(sp, L2); c.p[1] = TH(c.p[0], c.p[2]); c.yaw = Math.atan2(d[0], -d[2]); c.walk = (c.walk || 0) + dt * (c.run > 0 ? 20 : 9); } c.peck = Math.max(0, c.peck - dt); }
  // owl hoots at night
  if (night && (T.owl.t -= dt) < 0) { T.owl.t = rr(14, 30); crSnd('hoot', T.owl.p); } T.owl.look = Math.sin(t * 0.4) * 1.2 + (Math.sin(t * 0.13) > 0.8 ? 1.4 : 0);
  // butterflies: drift, rest on flowers with slow wings, flutter off when someone comes close
  for (const f of T.bfly) { f.f += dt * (f.st === 'rest' ? 3 : 24); f.t -= dt;
    if (f.st === 'rest') { if (f.t < 0 || crNear(f.p, 1.4)) { f.st = 'fly'; f.t = rr(3, 8); f.v = [rr(-1, 1), 1.2, rr(-1, 1)]; } continue; }
    const d = vsub(f.home, f.p); f.v = vadd(vsc(f.v, Math.exp(-dt * 1.5)), vsc(vadd(vsc(d, 0.7), [rr(-1, 1), rr(-0.6, 0.8), rr(-1, 1)]), dt * 3)); f.p = vadd(f.p, vsc(f.v, dt)); if (f.p[1] < f.home[1] - 0.2) f.p[1] = f.home[1] - 0.2; f.yaw = Math.atan2(f.v[0], f.v[2]);
    if (f.t < 0 && vlen(d) < 0.8) { f.st = 'rest'; f.t = rr(2, 7); f.p = vadd(f.home, [rr(-0.4, 0.4), -0.15, rr(-0.4, 0.4)]); } }
  for (const b of T.bees) { b.t -= dt; if (b.t < 0) { b.tgt = vadd(b.home, [rr(-0.8, 0.8), rr(-0.25, 0.3), rr(-0.8, 0.8)]); b.t = rr(0.6, 2.5); } b.p = vadd(b.p, vsc(vsub(b.tgt, b.p), Math.min(1, dt * 2.5))); }
  for (const s of T.snails) { if (CR.wet > 0.2) { s.yaw += Math.sin(t * 0.2 + s.p[0]) * dt * 0.2; s.p[0] += Math.sin(s.yaw) * 0.008 * dt; s.p[2] -= Math.cos(s.yaw) * 0.008 * dt; } }
  for (const g of T.geckos) { g.t -= dt; if (night && g.t < 0) { g.t = rr(4, 12); g.dart = 0.35; g.off = [clamp(g.off[0] + rr(-0.2, 0.2), -0.4, 0.4), clamp(g.off[1] + rr(-0.15, 0.15), -0.4, 0.15)]; if (Math.random() < 0.4) crSnd('gecko', g.base); } g.dart = Math.max(0, g.dart - dt); }
  for (const f of T.frogs) { if (f.jump >= 0) { f.jump += dt * 2.2; f.p = crArc(f.from, f.to, Math.min(1, f.jump), 0.3); if (f.jump >= 1) { f.jump = -1; f.p[1] = TH(f.p[0], f.p[2]); } }
    else if (crNear(f.p, 1.8)) { const a = Math.atan2(f.p[2] - PL.p[2], f.p[0] - PL.p[0]) + rr(-0.5, 0.5); f.from = f.p.slice(); f.to = vadd(f.p, [Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7]); f.to[1] = TH(f.to[0], f.to[2]); f.jump = 0; f.yaw = Math.atan2(f.to[0] - f.p[0], -(f.to[2] - f.p[2])); } }
  // cows and goats graze: walk a little, head down, moo, lie down at dusk
  for (const a of T.herd) { a.t -= dt; const resting = h > 18.8 || h < 6; a.lie += ((resting ? 1 : 0) - a.lie) * Math.min(1, dt * 0.6);
    if (!resting && a.t < 0) { a.t = rr(5, 14); if (Math.random() < 0.55) { const q = vadd(a.home, [rr(-a.rad, a.rad), 0, rr(-a.rad, a.rad)]); q[1] = TH(q[0], q[2]); if (crClear(a.p, q)) { a.tgt = q; a.st = 'walk'; } } else a.st = 'graze'; if (Math.random() < 0.25) crSnd(a.snd, a.p); }
    const d = vsub(a.tgt, a.p), L2 = Math.hypot(d[0], d[2]); if (a.st === 'walk' && L2 > 0.1 && a.lie < 0.2) { const sp = (a.mesh === COW || a.mesh === CALF ? 0.45 : 0.6) * dt; a.p[0] += d[0] / L2 * Math.min(sp, L2); a.p[2] += d[2] / L2 * Math.min(sp, L2); a.p[1] = TH(a.p[0], a.p[2]);
      let dy = Math.atan2(d[0], -d[2]) - a.yaw; while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU; a.yaw += dy * Math.min(1, dt * 1.5); a.ph += sp / 0.45 * PI; if (a.mesh === COW && Math.random() < dt * 1.2) crSnd('bell', a.p); } else if (a.st === 'walk') a.st = 'graze';
    a.head += ((a.st === 'graze' && a.lie < 0.5 ? 0.75 + Math.sin(t * 1.3 + a.p[0]) * 0.08 : 0.05) - a.head) * Math.min(1, dt * 1.5); }
  // squirrels: run up and down the trunk, forage on the ground, dash back up when someone comes
  for (const s of T.sq) { s.t -= dt; const groundP = [s.c[0] + Math.cos(s.a) * (s.R + 0.6), 0, s.c[2] + Math.sin(s.a) * (s.R + 0.6)]; groundP[1] = TH(groundP[0], groundP[2]);
    const danger = crNear(s.st === 'ground' ? groundP : [s.c[0], s.c[1] + s.h, s.c[2]], 4);
    if (s.st === 'trunk') { if (s.t < 0) { s.t = rr(1.5, 5); s.v = danger ? 1.5 : rr(-0.9, 0.9); if (Math.random() < 0.3) crSnd('squirrel', [s.c[0], s.c[1] + s.h, s.c[2]]); if (!danger && s.h < 0.4 && day && Math.random() < 0.5) { s.st = 'ground'; s.t = rr(3, 8); } }
      if (danger && s.v < 1) s.v = 1.6; s.h = clamp(s.h + s.v * dt, 0.05, 3.5); s.a += dt * 0.25 * Math.sign(s.v || 1); if (s.h >= 3.5 || s.h <= 0.05) s.v *= -0.5; }
    else { if (danger || s.t < 0) { s.st = 'trunk'; s.h = 0.1; s.v = danger ? 1.8 : 0.8; s.t = rr(2, 4); if (danger) crSnd('squirrel', groundP); } } }
  // Teo notices birds, hens and squirrels on the ground and gives chase
  if (typeof TEO !== 'undefined' && TEO.inited && !TEO.stay && (TEO.st === 'sit' || TEO.st === 'follow' && TEO.spd < 0.3 || TEO.st === 'sniff') && Math.random() < dt * 0.25) {
    let tgt = null; for (const F of T.flocks) for (const b of F.m) if (b.st === 'ground' && Math.hypot(b.p[0] - TEO.p[0], b.p[2] - TEO.p[2]) < 6 && Math.abs(b.p[1] - TEO.p[1]) < 1) tgt = b.p;
    for (const c of T.hens) if (Math.hypot(c.p[0] - TEO.p[0], c.p[2] - TEO.p[2]) < 7) tgt = c.p;
    for (const s of T.sq) if (s.st === 'ground') { const q = [s.c[0] + Math.cos(s.a) * (s.R + 0.6), 0, s.c[2] + Math.sin(s.a) * (s.R + 0.6)]; if (Math.hypot(q[0] - TEO.p[0], q[2] - TEO.p[2]) < 7) tgt = [q[0], TEO.p[1], q[2]]; }
    if (tgt) { TEO.chaseP = tgt.slice(); teoSet('chaseC', '🐕 Teo chases after them!'); teoBark(2, 0.8); } }
  // bees buzz softly when you are close
  if (AUD.ctx && S.sound) { if (!CR.buzz) { const o = AUD.ctx.createOscillator(), g = AUD.ctx.createGain(), l = AUD.ctx.createOscillator(), lg = AUD.ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 225; l.frequency.value = 17; lg.gain.value = 18; l.connect(lg); lg.connect(o.frequency); g.gain.value = 0; const f = AUD.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 450; o.connect(f); f.connect(g); g.connect(AUD.master); o.start(); l.start(); CR.buzz = g; }
    let bd = 99; if (day && !shelter) for (const b of T.bees) bd = Math.min(bd, Math.hypot(b.p[0] - cam.pos[0], b.p[1] - cam.pos[1], b.p[2] - cam.pos[2])); CR.buzz.gain.setTargetAtTime(0.012 * clamp(1 - bd / 3, 0, 1), AUD.ctx.currentTime, 0.2); }
}
// ---- drawing ----
EXTRA_DRAW.push((prog, shadow) => {
  if (!CRT || S.critters === 0) return; const T = CRT, t = CR.t, h = S.time, day = h > 6 && h < 18.4, night = h > 19.5 || h < 5.6, dusk = h > 18.2 && h < 20.5, shelter = (L.rain || 0) > 0.15, wint = S.season === 'winter';
  const far = (p, r) => Math.hypot(p[0] - cam.pos[0], p[2] - cam.pos[2]) > r;
  // farm animals cast shadows; the small things don't
  for (const a of T.herd) { if (far(a.p, shadow ? 30 : 90)) continue; const Q = a.mesh, s = Q.s, by = Q.h * s - a.lie * 0.45 * s, lg = Math.sin(a.ph) * 0.35 * (a.st === 'walk' ? 1 : 0);
    const root = lmat([a.p[0], a.p[1] + by, a.p[2]], -a.yaw, 0, 0); drawMesh(prog, Q.body, root); drawMesh(prog, Q.head, lmul(root, lmat([0, 0.18 * s, -0.6 * s], 0, -a.head * 0.9 + a.lie * 0.3, 0)));
    const LP = [[-0.18, -0.12, -0.42], [0.18, -0.12, -0.42], [-0.18, -0.12, 0.42], [0.18, -0.12, 0.42]]; for (let i = 0; i < 4; i++) { const sw = i === 0 || i === 3 ? lg : -lg; drawMesh(prog, Q.leg, lmul(root, lmat(LP[i].map(v => v * s), 0, a.lie > 0.5 ? 1.45 : sw, 0))); } }
  for (const c of T.hens) { if (far(c.p, shadow ? 20 : 50)) continue; const B = BIRDS[c.type], bob = Math.abs(Math.sin(c.walk || 0)) * 0.01, pk = c.peck > 0 ? 0.5 + Math.sin(t * 18) * 0.25 : 0;
    crBird(prog, B, [c.p[0], c.p[1] + 0.085 * B.s + bob, c.p[2]], c.yaw, 0.08, -pk); }
  if (shadow) return;
  if (!shelter) for (const F of T.flocks) for (const b of F.m) { if (far(b.p, 40)) continue; const B = BIRDS[F.type], fly = b.st === 'flyaway' || b.st === 'flyback';
    crBird(prog, B, [b.p[0], b.p[1] + 0.085 * B.s, b.p[2]], b.yaw, fly ? Math.sin(t * 40 + b.p[0]) * 0.9 : 0.08, fly ? 0 : -(b.peck > 0 ? 0.5 + Math.sin(t * 20) * 0.3 : 0)); }
  for (const b of T.perched) { if (far(b.p, 60) || (b.type === 'parrot' && (!day || shelter) && b.st === 'perch')) continue; const B = BIRDS[b.type], fly = b.st === 'fly'; crBird(prog, B, [b.p[0], b.p[1] + 0.085 * B.s, b.p[2]], b.yaw, fly ? Math.sin(t * 30 + b.p[2]) * 0.9 : 0.08); }
  if (T.king && !far(T.king.p, 50)) crBird(prog, BIRDS.kingfisher, T.king.p, T.king.st === 'perch' ? 1.2 : Math.atan2(T.king.home[0] - T.king.p[0], -(T.king.home[2] - T.king.p[2])) + (T.king.st === 'dive' ? PI : 0), T.king.st === 'perch' ? 0.08 : Math.sin(t * 45) * 0.9, T.king.st === 'dive' ? -0.6 : 0);
  if (night && !far(T.owl.p, 70)) { const root = lmat(T.owl.p, -T.owl.yaw - T.owl.look * 0.3, 0, 0); drawMesh(prog, OWL, root); }
  if ((dusk || night) && !shelter) for (const b of T.bats) { const a = b.ph + t * b.sp, p = [b.c[0] + Math.cos(a) * b.r + Math.sin(t * 3 + b.ph) * 0.6, b.c[1] + b.h + Math.sin(t * 2.3 + b.ph) * 0.8, b.c[2] + Math.sin(a) * b.r];
    if (far(p, 60)) continue; const fl = Math.sin(t * 28 + b.ph); m4trs(CRM, p, qFromYaw(-a - Math.sign(b.sp) * PI / 2), [1, 0.3 + Math.abs(fl), 1], [0, 0, 0]); drawMesh(prog, BAT, CRM); }
  if (day && !shelter) { const nB = wint ? Math.ceil(T.bfly.length * 0.3) : T.bfly.length; for (let i = 0; i < nB; i++) { const f = T.bfly[i]; if (far(f.p, 30)) continue; const w = f.st === 'rest' ? 0.35 + 0.65 * Math.abs(Math.sin(f.f)) : 0.2 + 0.8 * Math.abs(Math.sin(f.f));
      m4trs(CRM, f.p, qFromYaw(f.yaw), [w, 1, 1], [0, 0, 0]); prog.f('uTint', f.col[0], f.col[1], f.col[2], 0.9); drawMesh(prog, BFLY_W, CRM); prog.f('uTint', 0, 0, 0, 0); m4trs(CRM, f.p, qFromYaw(f.yaw), [1, 1, 1], [0, 0, 0]); drawMesh(prog, BFLY_B, CRM); }
    if (!wint) for (const b of T.bees) { if (far(b.p, 18)) continue; m4trs(CRM, b.p, qFromYaw(t * 3 + b.ph), [1, 0.6 + 0.4 * Math.abs(Math.sin(t * 80 + b.ph)), 1], [0, 0, 0]); drawMesh(prog, BEE, CRM); } }
  if (night || dusk) for (const m of T.moths) { if (m.o.off || m.o.hidden) continue; const q = m.o.body.position; if (far([q.x, 0, q.z], 20)) continue; const a = m.ph + t * m.sp, p = [q.x + Math.cos(a) * m.r, q.y + m.h + Math.sin(t * 7 + m.ph) * 0.06, q.z + Math.sin(a) * m.r];
    m4trs(CRM, p, qFromYaw(-a), [0.4 + 0.6 * Math.abs(Math.sin(t * 50 + m.ph)), 1, 1], [0, 0, 0]); drawMesh(prog, MOTH, CRM); }
  if (T.ants && !far(T.ants.a, 12)) { const A = T.ants; for (let i = 0; i < A.n; i++) { const k = ((t * 0.04 + i / A.n) % 1), dir = i % 2, kk = dir ? k : 1 - k; const p = vadd(A.a, vsc(vsub(A.b, A.a), kk)); p[0] += Math.sin(kk * 40 + i) * 0.012;
      m4trs(CRM, p, qFromYaw(dir ? 0 : PI), [1, 1, 1], [0, 0, 0]); drawMesh(prog, ANT, CRM); } }
  if (CR.wet > 0.2) for (const s of T.snails) { if (far(s.p, 14)) continue; m4trs(CRM, s.p, qFromYaw(-s.yaw), [1, 1, 1], [0, 0, 0]); drawMesh(prog, SNAIL, CRM); }
  if (night) for (const g of T.geckos) { const n = g.n, side = [-n[2], 0, n[0]], p = vadd(vadd(g.base, vsc(side, g.off[0])), [0, g.off[1], 0]); if (far(p, 16)) continue;
    const yaw = Math.atan2(n[0], -n[2]); const root = lmat(p, -yaw, -PI / 2, g.dart > 0 ? 0.4 : 0); drawMesh(prog, GECKO, root); }
  if ((S.season === 'monsoon' && (CR.wet > 0.1 || night || dusk)) || (L.rain || 0) > 0.3) for (const f of T.frogs) { if (far(f.p, 25)) continue; m4trs(CRM, f.p, qFromYaw(-f.yaw), [1, 1, 1], [0, 0, 0]); drawMesh(prog, FROG, CRM); }
  for (const s of T.sq) { let p, root; if (s.st === 'trunk') { p = [s.c[0] + Math.cos(s.a) * s.R, s.c[1] + s.h, s.c[2] + Math.sin(s.a) * s.R]; const out = Math.atan2(Math.cos(s.a), -Math.sin(s.a)); root = lmat(p, -out - PI / 2, s.v >= 0 ? -PI / 2 : PI / 2, 0); }
    else { p = [s.c[0] + Math.cos(s.a) * (s.R + 0.6), 0, s.c[2] + Math.sin(s.a) * (s.R + 0.6)]; p[1] = TH(p[0], p[2]) + 0.03 + Math.abs(Math.sin(t * 9)) * 0.03; root = lmat(p, -s.a, 0, 0); }
    if (far(p, 40)) continue; drawMesh(prog, SQRL, root); }
});
// ---- Teo chasing (an extra state for 36_teo) and director shots of creatures ----
{ const tt = teoTick; teoTick = dt => { if (TEO.st === 'chaseC') { TEO.t += dt; if (!TEO.chaseP) { teoSet('sit'); return; } const d = teoMoveTo(dt, TEO.chaseP, 4.6); if (d < 0.6 || TEO.t > 3.5) { teoSet('sit'); TEO.idle = 1; TEO.mood = 1; } return; } tt(dt); }; }
function crSpots() { if (!CRT) return []; const T = CRT, out = []; for (const F of T.flocks) for (const b of F.m) if (b.st === 'ground') out.push(b.p); for (const c of T.hens) out.push(c.p); for (const a of T.herd) out.push(a.p); for (const b of T.perched) if (b.st === 'perch') out.push(b.p); if (T.king) out.push(T.king.p); return out; }
{ const ap = adPick; adPick = () => { const near = crSpots().filter(p => Math.hypot(p[0] - PL.p[0], p[2] - PL.p[2]) < 14); if (near.length && Math.random() < 0.18) { AD.crit = near[Math.floor(Math.random() * near.length)]; return 'critter'; } return ap(); }; }
{ const ap = adPost; adPost = dt => { ap(dt); if (!AD.on || AD.shot !== 'critter' || !AD.crit || camMode !== 'walk') return; const c = vadd(AD.crit, [0, 0.15, 0]), dir = vnorm(vsub(PL.p, c)); let want = vadd(c, vadd(vsc([dir[0], 0, dir[2]], 1.6), [-dir[2] * 0.6 * AD.side, 0.35, dir[0] * 0.6 * AD.side])); want = adClamp(c, want);
  AD.pos = AD.t < 0.05 || !AD.pos3 ? want : vadd(AD.pos3, vsc(vsub(want, AD.pos3), Math.min(1, dt * 3))); AD.pos3 = AD.pos; const d = vnorm(vsub(c, AD.pos)); cam.pos = AD.pos.slice(); cam.yaw = Math.atan2(d[0], -d[2]); cam.pitch = Math.asin(clamp(d[1], -1, 1)); cam.fov = 40 * DEG; }; }
AD_NAME.critter = '🐦 Wildlife';
EPISODES.push({ name: 'Morning on the farm', time: 6.4, weather: 'clear', season: 'monsoon', place: 'o_shed', shot: 'critter' });
{ const drop = $('menuDrop'); if (drop) { const b = document.createElement('button'); b.id = 'bCrit'; b.type = 'button'; const NM = ['off', 'few', 'lots'];
  const sync = () => { b.innerHTML = `<span class="tx">🐾 Creatures: ${NM[S.critters]}</span><span class="ic">🐾</span>`; b.classList.toggle('on', S.critters > 0); }; sync();
  b.onclick = () => { S.critters = (S.critters + 2) % 3; CRT = null; saveSettings(); sync(); toast('Creatures: ' + NM[S.critters], 1000); }; drop.appendChild(b); } }
window.__CR = { CR, get T() { return CRT; }, crInit, crSpots };
