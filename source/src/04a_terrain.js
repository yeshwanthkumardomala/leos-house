// ---------- the hill: Leo's house sits alone on the flat top of a rounded Western Ghats hill ----------
// Plateau (house + plot) x −24…24, z −22…20 at y = −0.6. Slopes fall away on every side to a valley ~320 m out,
// then rise again to forested ridges. Curved terraces step down the front (south) slope; the pond lies ~200 m downhill;
// a stream runs from a waterfall on the eastern ridge through the valley past the water mill.
const GY0 = -0.6;
const PLAT = { x0: -24, x1: 24, z0: -22, z1: 20 };
const POND = { x: 70, z: 192, R: 15 };
const LOOK = { x: -95, z: -125 };
const MARK = { x: -42, z: -62 };
const TERR = { a0: 55 * DEG, a1: 125 * DEG, core0: 62 * DEG, core1: 118 * DEG, d0: 14, step: 7, n: 19, trail: 88 * DEG };
const STREAM_CTRL = [[440, -70], [395, 25], [335, 125], [272, 200], [218, 262], [150, 322], [60, 366], [-60, 392], [-210, 384]];
const MILL = { x: 225, z: 272 };

// value noise and fbm (deterministic)
const _h2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, z) { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(_h2(i, j), _h2(i + 1, j), u), lerp(_h2(i, j + 1), _h2(i + 1, j + 1), u), v); }
const vfbm = (x, z) => 0.55 * vnoise(x, z) + 0.28 * vnoise(x * 2.03 + 5.2, z * 2.03 + 1.3) + 0.17 * vnoise(x * 4.1 + 9.7, z * 4.1 + 3.1);

const platD = (x, z) => Math.hypot(Math.max(PLAT.x0 - x, 0, x - PLAT.x1), Math.max(PLAT.z0 - z, 0, z - PLAT.z1));
const angOf = (x, z) => Math.atan2(z, x);
const hwob = a => 2.5 * Math.sin(3 * a + 1) + 1.5 * Math.sin(5 * a + 2);
function ddOf(x, z) { const d = platD(x, z); return d + hwob(angOf(x, z)) * smooth(0, 20, d); }
// the hill's profile by (wobbled) distance from the plateau edge
function hBase(dd) {
  const c = Math.min(dd, 320); let h = GY0 - (0.16 * c + 0.0007 * c * c);
  if (dd > 330) h += (dd - 330) * 0.42 * smooth(330, 460, dd);
  return h;
}
function hNoise(x, z, d, dd) {
  let n = (vfbm(x * 0.012, z * 0.012) - 0.5) * (2 + dd * 0.045) * smooth(8, 40, d);
  if (dd > 380) n += (vfbm(x * 0.004 + 3, z * 0.004 + 7) - 0.35) * 110 * smooth(380, 650, dd);
  n += 26 * Math.exp(-((x - LOOK.x) ** 2 + (z - LOOK.z) ** 2) / (2 * 22 * 22));
  return n;
}
// terraces: how much of a point is terrace (0…1), and the tread height there
function terrW(a, dd) {
  if (a < TERR.a0 || a > TERR.a1 || dd < TERR.d0 - 2 || dd > TERR.d0 + TERR.n * TERR.step + 6) return 0;
  return smooth(TERR.a0, TERR.core0, a) * smooth(TERR.a1, TERR.core1, a) * smooth(TERR.d0 - 2, TERR.d0 + 1, dd) * smooth(TERR.d0 + TERR.n * TERR.step + 6, TERR.d0 + TERR.n * TERR.step, dd)
    * smooth(1.2 * DEG, 3 * DEG, Math.abs(a - TERR.trail));
}
const treadK = dd => clamp(Math.floor((dd - TERR.d0) / TERR.step), 0, TERR.n - 1);
const treadH = k => hBase(TERR.d0 + k * TERR.step);
// the stream bed, precomputed: a smooth polyline with heights that only ever go downhill
const STREAM_PTS = (() => {
  const out = []; for (let i = 0; i < STREAM_CTRL.length - 1; i++) { const a = STREAM_CTRL[Math.max(0, i - 1)], b = STREAM_CTRL[i], c = STREAM_CTRL[i + 1], d = STREAM_CTRL[Math.min(STREAM_CTRL.length - 1, i + 2)];
    const n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
      out.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]); } }
  out.push(STREAM_CTRL[STREAM_CTRL.length - 1]);
  let prev = 1e9; return out.map(([x, z]) => { const d = platD(x, z), dd = ddOf(x, z); let y = hBase(dd) + hNoise(x, z, d, dd) * 0.6 - 1.1; y = Math.min(y, prev - 0.02); prev = y; return [x, z, y]; });
})();
const STREAM_BB = STREAM_PTS.reduce((b, p) => [Math.min(b[0], p[0]), Math.max(b[1], p[0]), Math.min(b[2], p[1]), Math.max(b[3], p[1])], [1e9, -1e9, 1e9, -1e9]);
function streamNear(x, z) { // distance to the stream and the bed height there
  if (x < STREAM_BB[0] - 12 || x > STREAM_BB[1] + 12 || z < STREAM_BB[2] - 12 || z > STREAM_BB[3] + 12) return null;
  let best = 1e9, by = 0;
  for (let i = 0; i < STREAM_PTS.length - 1; i++) { const a = STREAM_PTS[i], b = STREAM_PTS[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    if (Math.abs(x - a[0]) > 16 && Math.abs(x - b[0]) > 16) continue; if (Math.abs(z - a[1]) > 16 && Math.abs(z - b[1]) > 16) continue;
    const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; by = lerp(a[2], b[2], t); } }
  return best < 12 ? { d: best, y: by } : null;
}
const POND_L = (() => { const d = platD(POND.x, POND.z), dd = ddOf(POND.x, POND.z); return hBase(dd) + hNoise(POND.x, POND.z, d, dd); })();
POND.wy = POND_L - 0.22;
// the ancient banyan's meadow: a level green clearing about 100 m west of the house (bible: ~100 m walk)
const BANYAN = { x: -98, z: 6, R: 22 };
BANYAN.y = (() => { const d = platD(BANYAN.x, BANYAN.z), dd = ddOf(BANYAN.x, BANYAN.z); return hBase(dd) + hNoise(BANYAN.x, BANYAN.z, d, dd); })();

// ground height anywhere (walking, placing, the terrain mesh, cloth)
function TH(x, z) {
  if (x >= PLAT.x0 && x <= PLAT.x1 && z >= PLAT.z0 && z <= PLAT.z1) return GY0;
  const d = platD(x, z), dd = d + hwob(angOf(x, z)) * smooth(0, 20, d), a = angOf(x, z);
  const nz = hNoise(x, z, d, dd); let h = hBase(dd) + nz;
  const w = terrW(a, dd); if (w > 0) h = lerp(h, treadH(treadK(dd)), w);
  const pr = Math.hypot(x - POND.x, z - POND.z);
  if (pr < POND.R + 16) { const f = smooth(POND.R, POND.R + 16, pr), floor = pr < POND.R ? POND_L - 0.3 - 1.7 * (1 - (pr / POND.R) ** 2) : POND_L + 0.02; h = lerp(floor, h, f); }
  { const bd = Math.hypot(x - BANYAN.x, z - BANYAN.z); if (bd < BANYAN.R + 18) h = lerp(BANYAN.y + 0.15 * Math.sin(x * 0.2) * Math.sin(z * 0.17), h, smooth(BANYAN.R, BANYAN.R + 18, bd)); }
  const s = streamNear(x, z); if (s) { h = Math.min(h, lerp(s.y + 0.55, h, smooth(3, 11, s.d))); if (s.d < 3) h = Math.min(h, lerp(s.y - 0.45, s.y + 0.55, smooth(0.4, 3, s.d))); }
  return h;
}
const terrainUp = (x, z) => TH(x, z) + 0.0; // placement helper

// a point on the contour line at (wobbled) distance dd, in direction a from the house
function pointAt(a, dd) { let lo = 0, hi = 900; const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ddOf(c * m, s * m) < dd) lo = m; else hi = m; } return [c * lo, s * lo]; }
