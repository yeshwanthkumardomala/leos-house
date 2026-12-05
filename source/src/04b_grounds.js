// ---------- the grounds: a 40 × 32 m plot round the house, then the stream, the forest and the Ghats beyond ----------
// Plot x −20…20 (west…east), z −17…15 (back…front). Ground level y = −0.6.
const GY = GY0;
const PLOT = { x0: -20, x1: 20, z0: -17, z1: 15 };
const WELL = { x: 14.5, z: 2.0, rIn: 0.62, rOut: 0.86, top: GY + 0.78, pulley: [14.5, GY + 1.72, 2.0], water: GY - 2.9 };
const SHED = { x0: 13, x1: 19, z0: -15, z1: -10.6 };
const STREAM = { w: 2.8 };
const TRAILS = []; // footpaths (polylines of [x, z]), for the map and the drone
const ORCHARD = []; // tree centres + kind, used for fruit
const STEPPING = []; // stepping stones on the side path (movable, 05e)
const CLOTHLINE = { x0: -8.3, x1: -2.6, z: -15.6, y: GY + 1.95 };
const oarea = (n, x0, x1, z0, z1) => { area(n, 0, x0, x1, z0, z1); AREAS[AREAS.length - 1].out = true; };

const LITE = matchMedia('(pointer: coarse)').matches; // phones: a lighter forest
let GROUNDS_FAR_GB = null, GROUNDS_TERR_GB = null, POND_GB = null; let FIELD = null; const CROWNS = [], REEDS = [], GARDEN_SLOTS = [];
const TWIST = { x: 15.6, z: 10.8, branch: [[14.2, GY0 + 4.3, 11.0], [11.4, GY0 + 4.6, 11.1]], anchors: [[13.18, GY0 + 4.2, 11.05], [12.02, GY0 + 4.32, 11.08]] };
const WATERFALL = {};
function buildGrounds() {
  let g = new GB(); const gNear = g; srand(4040);
  const box = (x0, x1, y0, y1, z0, z1, col, mat, o = {}) => { g.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, mat, Object.assign({ exact: true }, o)); if (o.solid !== false) sbox((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0); };
  const flat = (x0, x1, z0, z1, y, mat, col = [1, 1, 1]) => g.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], col, mat, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], [0, 1, 0]);
  // a ribbon along a polyline (paths, the stream, its banks)
  const ribbon = (pts, w, y, mat, col = [1, 1, 1], yOf) => {
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const yy = yOf ? yOf(pts[i]) : y; L.push([pts[i][0] - dz * w / 2, yy, pts[i][1] + dx * w / 2]); R.push([pts[i][0] + dz * w / 2, yy, pts[i][1] - dx * w / 2]); }
    for (let i = 0; i < n - 1; i++) g.quad(L[i], R[i], R[i + 1], L[i + 1], col, mat, [[L[i][0], L[i][2]], [R[i][0], R[i][2]], [R[i + 1][0], R[i + 1][2]], [L[i + 1][0], L[i + 1][2]]], [0, 1, 0]);
  };
  const smoothPts = (ctrl, step = 0.5) => { const out = []; for (let i = 0; i < ctrl.length - 1; i++) { const a = ctrl[Math.max(0, i - 1)], b = ctrl[i], c = ctrl[i + 1], d = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); out.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]); } }
    out.push(ctrl[ctrl.length - 1]); return out; };

  // ---- the hilltop clearing (with an opening for the well shaft); the slopes are the terrain mesh ----
  const H = [WELL.x - 0.9, WELL.x + 0.9, WELL.z - 0.9, WELL.z + 0.9], P = PLAT;
  for (const [x0, x1, z0, z1] of [[P.x0, P.x1, P.z0, H[2]], [P.x0, P.x1, H[3], P.z1], [P.x0, H[0], H[2], H[3]], [H[1], P.x1, H[2], H[3]]]) {
    flat(x0, x1, z0, z1, GY, M.GRASS); sbox((x0 + x1) / 2, GY - 1, (z0 + z1) / 2, x1 - x0, 2, z1 - z0);
  }
  // ---- paths on the hilltop: gate path, side garden, east yard ----
  flat(-1.3, 1.3, 14.75, 15.55, GY + 0.012, M.STONE);
  const sidePath = smoothPts([[-6.4, 13.0], [-10.6, 12.6], [-11.6, 8.5], [-11.3, 0], [-11.8, -7.5], [-11.0, -12.8], [-8.4, -15.2], [-7.5, -17.4]]);
  ribbon(sidePath, 1.15, GY + 0.01, M.EARTH);
  const eastPath = smoothPts([[6.3, 13.0], [11.0, 10.5], [12.4, 4.6], [12.6, -3], [13.3, -8.5], [15.6, -10.4]]);
  ribbon(eastPath, 1.1, GY + 0.01, M.EARTH);
  // stepping stones on the side garden path
  for (let i = 3; i < sidePath.length - 2; i += 2) { const p = sidePath[i]; STEPPING.push([p[0] + rr(-0.15, 0.15), p[1] + rr(-0.1, 0.1), rr(0.26, 0.34), rr(0.22, 0.3), rnd() * TAU]); }

  // ---- front wall of laterite with a gate, low rear wall with a wicket gate ----
  const latWall = (x0, x1, z, h, t = 0.35) => { box(x0, x1, GY, GY + h, z - t / 2, z + t / 2, [1, 1, 1], M.LATERITE); box(x0 - 0.02, x1 + 0.02, GY + h, GY + h + 0.07, z - t / 2 - 0.04, z + t / 2 + 0.04, [0.72, 0.66, 0.56], M.STONE, { r: 0.015 }); };
  const latPillar = (x, z, w, h) => { box(x - w / 2, x + w / 2, GY, GY + h, z - w / 2, z + w / 2, [1, 1, 1], M.LATERITE); box(x - w / 2 - 0.05, x + w / 2 + 0.05, GY + h, GY + h + 0.09, z - w / 2 - 0.05, z + w / 2 + 0.05, [0.72, 0.66, 0.56], M.STONE, { r: 0.02 });
    g.ell(x, GY + h + 0.22, z, w * 0.3, 0.16, w * 0.3, C.clay, M.CLAY, 12, { exact: true }); g.cyl(x, GY + h + 0.09, z, w * 0.18, 0.06, 12, C.clay, M.CLAY); };
  latWall(PLOT.x0, -2.05, PLOT.z1, 1.3); latWall(2.05, PLOT.x1, PLOT.z1, 1.3);
  latPillar(-1.75, PLOT.z1, 0.6, 1.85); latPillar(1.75, PLOT.z1, 0.6, 1.85);
  latWall(PLOT.x0, -8.5, PLOT.z0, 1.0); latWall(-6.5, PLOT.x1, PLOT.z0, 1.0);
  latPillar(-8.3, PLOT.z0, 0.4, 1.3); latPillar(-6.7, PLOT.z0, 0.4, 1.3);
  DOORWAYS.push({ ax: 'x', c: PLOT.z1, a0: -1.45, a1: 1.45, y0: GY, h: 1.4, dbl: true, hinge: 'a0', side: -1, open: 0, name: 'Front gate', gate: true });
  DOORWAYS.push({ ax: 'x', c: PLOT.z0, a0: -8.1, a1: -6.9, y0: GY, h: 1.15, dbl: false, hinge: 'a0', side: 1, open: 0, name: 'Back gate', gate: true });
  // ---- bamboo fences down both sides ----
  const BAM = [0.62, 0.55, 0.30];
  for (const x of [PLOT.x0, PLOT.x1]) {
    const z0 = PLOT.z0 + 0.25, z1 = PLOT.z1 - 0.25, L = z1 - z0;
    for (let z = z0; z <= z1 + 0.01; z += 2) g.cyl(x, GY, z, 0.055, 1.65, 8, BAM.map(c => c * 0.8), M.BAMBOO);
    for (const y of [0.35, 0.85, 1.35]) g.cyl(x + 0.07 * Math.sign(-x), GY + y, z0, 0.03, L, 6, BAM, M.BAMBOO, { rx: PI / 2 });
    for (let z = z0 + 0.06; z < z1; z += 0.11) g.cyl(x, GY + 0.02, z, 0.022, rr(1.38, 1.52), 5, BAM.map(c => c * rr(0.85, 1.1)), M.BAMBOO);
    sbox(x, GY + 0.8, (z0 + z1) / 2, 0.16, 1.6, L + 0.5);
  }

  // ---- front yard: flower beds along the wall, the tulsi platform ----
  for (const [x0, x1] of [[-18.6, -2.8], [2.8, 18.6]]) {
    box(x0, x1, GY, GY + 0.22, 14.0, 14.75, [1, 1, 1], M.BRICK, { r: 0.01 });
    flat(x0 + 0.06, x1 - 0.06, 14.06, 14.69, GY + 0.225, M.EARTH);
    for (let x = x0 + 0.35; x < x1 - 0.2; x += rr(0.45, 0.7)) {
      if (rnd() < 0.45) { // hibiscus
        for (let k = 0; k < 26; k++) g.leaf(x + rr(-0.2, 0.2), GY + 0.25 + rr(0.05, 0.75), 14.38 + rr(-0.18, 0.18), rr(0.09, 0.14), rr(0.06, 0.09), rnd() * TAU, rr(-1.2, 1.2), [0.16, 0.3, 0.1]);
        for (let k = 0; k < 3; k++) g.ell(x + rr(-0.2, 0.2), GY + 0.4 + rr(0.2, 0.6), 14.42 + rr(-0.15, 0.15), 0.05, 0.035, 0.05, [0.75, 0.08, 0.06], M.SHEET, 8);
      } else { // marigolds
        for (let k = 0; k < 14; k++) g.leaf(x + rr(-0.15, 0.15), GY + 0.24, 14.38 + rr(-0.12, 0.12), rr(0.1, 0.16), rr(0.03, 0.05), rnd() * TAU, -rr(0.4, 1.1), [0.18, 0.32, 0.1]);
        for (let k = 0; k < 5; k++) g.ell(x + rr(-0.13, 0.13), GY + 0.42 + rr(0, 0.12), 14.38 + rr(-0.1, 0.1), 0.04, 0.03, 0.04, rnd() < 0.5 ? [0.95, 0.45, 0.04] : [0.95, 0.7, 0.05], M.WOOL, 8);
      }
    }
  }
  { const x = 4.6, z = 13.3; box(x - 0.42, x + 0.42, GY, GY + 0.82, z - 0.42, z + 0.42, [0.86, 0.8, 0.7], M.PLASTER, { r: 0.02 });
    box(x - 0.5, x + 0.5, GY + 0.82, GY + 0.9, z - 0.5, z + 0.5, [0.55, 0.3, 0.18], M.STONE, { r: 0.02 });
    for (const [dx, dz] of [[0, 0.43], [0.43, 0], [-0.43, 0], [0, -0.43]]) g.ell(x + dx, GY + 0.45, z + dz, 0.09, 0.12, 0.01 + Math.abs(dx) * 0.0, [0.75, 0.25, 0.08], M.PAINT, 10, { ry: dx ? PI / 2 : 0 });
    g.cyl(x, GY + 0.9, z, 0.22, 0.14, 14, C.clay, M.CLAY, { r2: 0.27 });
    srand(9); for (let k = 0; k < 90; k++) { const a = rnd() * TAU, r = rr(0, 0.16), y = GY + 1.04 + rr(0, 0.55); g.leaf(x + Math.cos(a) * r, y, z + Math.sin(a) * r, rr(0.05, 0.08), rr(0.03, 0.05), a, -rr(0.2, 1.0), [0.2, 0.32, 0.12]); }
    for (let k = 0; k < 12; k++) g.cyl(x + rr(-0.1, 0.1), GY + 1.04, z + rr(-0.1, 0.1), 0.006, rr(0.4, 0.62), 4, [0.36, 0.22, 0.24], M.WOOD); }

  // ---- the well: laterite parapet, two posts, crossbar and pulley ----
  { const { x, z } = WELL, n = 22;
    for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = (a0 + a1) / 2, rm = (WELL.rIn + WELL.rOut) / 2;
      g.box(x + Math.cos(am) * rm, (GY + WELL.top) / 2, z + Math.sin(am) * rm, WELL.rOut - WELL.rIn, WELL.top - GY, rm * (a1 - a0) + 0.01, [1, 1, 1], M.LATERITE, { exact: true, ry: -am, sharp: true });
      g.box(x + Math.cos(am) * rm, WELL.top + 0.04, z + Math.sin(am) * rm, WELL.rOut - WELL.rIn + 0.08, 0.08, rm * (a1 - a0) + 0.04, [0.68, 0.62, 0.52], M.STONE, { exact: true, ry: -am, r: 0.01 });
      if (i % 2 === 0) sbox(x + Math.cos(am) * rm, (GY + WELL.top) / 2, z + Math.sin(am) * rm, 0.3, WELL.top - GY, 0.3);
    }
    g.cyl(x, WELL.water - 0.6, z, WELL.rIn, GY - WELL.water + 0.6, 22, [0.32, 0.3, 0.26], M.STONE, { caps: false, exact: true });
    g.cyl(x, WELL.water, z, WELL.rIn, 0.01, 22, [0.04, 0.09, 0.08], M.WATER, { exact: true });
    sbox(x, WELL.water - 0.5, z, 1.4, 1, 1.4);
    for (const dx of [-1.0, 1.0]) { g.box(x + dx, GY + 1.0, z, 0.14, 2.0, 0.14, C.woodR, M.WOOD, { g: 1, r: 0.02 }); sbox(x + dx, GY + 1.0, z, 0.16, 2.0, 0.16); }
    g.cyl(x - 1.08, WELL.pulley[1] + 0.12, z, 0.05, 2.16, 10, C.beam, M.WOOD, { rz: -PI / 2 });
    g.cyl(x - 0.05, WELL.pulley[1] + 0.12, z, 0.13, 0.1, 16, C.woodD, M.WOOD, { rz: -PI / 2 });
    g.cyl(x - 0.06, WELL.pulley[1] + 0.12, z, 0.1, 0.12, 16, [0.2, 0.15, 0.1], M.WOOD, { rz: -PI / 2 });
    // a little tiled hood over the crossbar
    g.quad([x - 1.25, WELL.pulley[1] + 0.25, z - 0.55], [x + 1.25, WELL.pulley[1] + 0.25, z - 0.55], [x + 1.25, WELL.pulley[1] + 0.55, z], [x - 1.25, WELL.pulley[1] + 0.55, z], [1, 1, 1], M.TILE, [[0, 0], [2.5, 0], [2.5, 0.6], [0, 0.6]]);
    g.quad([x - 1.25, WELL.pulley[1] + 0.55, z], [x + 1.25, WELL.pulley[1] + 0.55, z], [x + 1.25, WELL.pulley[1] + 0.25, z + 0.55], [x - 1.25, WELL.pulley[1] + 0.25, z + 0.55], [1, 1, 1], M.TILE, [[0, 0], [2.5, 0], [2.5, 0.6], [0, 0.6]]);
    box(x - 1.3, x + 1.3, GY, GY + 0.04, z + 0.95, z + 1.6, [0.42, 0.39, 0.34], M.STONE, { solid: false }); // washing stone
    g.box(x + 0.4, GY + 0.22, z + 1.3, 0.7, 0.44, 0.45, [0.42, 0.39, 0.34], M.STONE, { r: 0.03 }); sbox(x + 0.4, GY + 0.22, z + 1.3, 0.7, 0.44, 0.45);
  }

  // ---- cow shed: laterite back and side walls, tiled lean-to roof on wooden posts ----
  { const { x0, x1, z0, z1 } = SHED, yb = GY + 2.75, yf = GY + 2.1;
    box(x0, x1, GY, GY + 0.1, z0, z1, [1, 1, 1], M.STONE, { sharp: false });
    box(x0, x1, GY, yb, z0 - 0.3, z0, [1, 1, 1], M.LATERITE);
    for (const x of [x0, x1]) box(x - 0.15, x + 0.15, GY, GY + 1.25, z0, z1 - 1.2, [1, 1, 1], M.LATERITE);
    for (const x of [x0 + 0.15, (x0 + x1) / 2, x1 - 0.15]) { g.cyl(x, GY + 0.1, z1, 0.1, yf - GY - 0.05, 10, C.woodR, M.WOOD); sbox(x, (GY + yf) / 2, z1, 0.2, yf - GY, 0.2); g.cyl(x, GY + 0.1, z1, 0.15, 0.25, 10, [0.6, 0.56, 0.48], M.STONE); }
    g.box((x0 + x1) / 2, yf - 0.05, z1, x1 - x0 + 0.2, 0.14, 0.16, C.beam, M.BEAM, { g: 0 });
    const tq = (a, b, c, d) => { g.quad(a, b, c, d, [1, 1, 1], M.TILE, [[0, 0], [vlen(vsub(b, a)), 0], [vlen(vsub(b, a)), vlen(vsub(c, b))], [0, vlen(vsub(c, b))]]); };
    tq([x1 + 0.4, yf - 0.15, z1 + 0.7], [x0 - 0.4, yf - 0.15, z1 + 0.7], [x0 - 0.4, yb + 0.12, z0 - 0.35], [x1 + 0.4, yb + 0.12, z0 - 0.35]);
    g.quad([x0 - 0.4, yb + 0.02, z0 - 0.35], [x1 + 0.4, yb + 0.02, z0 - 0.35], [x1 + 0.4, yf - 0.25, z1 + 0.7], [x0 - 0.4, yf - 0.25, z1 + 0.7], C.woodD, M.PLANK, [[0, 0], [6.8, 0], [6.8, 5], [0, 5]]);
    for (let x = x0; x <= x1 + 0.01; x += 0.75) { const a = [x, yf - 0.28, z1 + 0.7], b = [x, yb - 0.02, z0 - 0.35], d = vsub(b, a), L = vlen(d); g.push((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, PI / 2, 0, Math.atan2(d[1], Math.hypot(d[0], d[2]))); g.box(0, 0, 0, L, 0.1, 0.07, C.beam, M.BEAM, { g: 0 }); g.pop(); }
    // stone manger along the back wall with hay in it, water trough out front
    box(x0 + 0.5, x1 - 0.5, GY + 0.1, GY + 0.65, z0 + 0.05, z0 + 0.7, [0.62, 0.58, 0.5], M.STONE, { r: 0.02 });
    g.box((x0 + x1) / 2, GY + 0.66, z0 + 0.38, x1 - x0 - 1.1, 0.06, 0.5, [0.75, 0.6, 0.3], M.STRAW, { r: 0.03 });
    for (let k = 0; k < 40; k++) g.cyl(rr(x0 + 0.7, x1 - 0.7), GY + 0.66, z0 + 0.38 + rr(-0.2, 0.2), 0.005, rr(0.1, 0.25), 3, [0.8, 0.66, 0.32], M.STRAW, { rz: rr(-1.2, 1.2), ry: rnd() * TAU });
    box(17.0, 18.3, GY, GY + 0.45, -9.95, -9.4, [0.6, 0.56, 0.48], M.STONE, { r: 0.03 });
    flat(17.08, 18.22, -9.88, -9.47, GY + 0.4, M.WATER, [0.05, 0.1, 0.08]);
    // tools hanging on the wall, a rope coil, a haystack outside
    for (const [x, rz] of [[13.6, 0.08], [13.95, -0.05]]) { g.push(x, GY + 1.15, z0 + 0.05, 0, 0, rz); g.cyl(0, -0.65, 0, 0.02, 1.4, 6, C.woodL, M.WOOD); g.box(0, -0.72, 0.02, 0.22, 0.12, 0.02, C.metal, M.METAL); g.pop(); }
    g.cyl(x1 - 0.7, GY + 0.1, z0 + 1.2, 0.25, 0.08, 14, [0.62, 0.52, 0.34], M.STRAW, { r2: 0.22 });
    { const hx = 11.2, hz = -14.6; g.cyl(hx, GY, hz, 0.05, 3.4, 6, C.woodL, M.WOOD); g.cyl(hx, GY, hz, 1.25, 2.2, 18, [0.48, 0.36, 0.17], M.STRAW, { r2: 0.25 }); g.cyl(hx, GY + 2.2, hz, 0.25, 0.4, 12, [0.44, 0.33, 0.16], M.STRAW, { r2: 0.02 });
      sbox(hx, GY + 0.7, hz, 1.9, 1.4, 1.9); }
  }

  // ---- back garden: raised vegetable beds, a gourd pandal, the clothesline ----
  const bed = (cx, cz, w, d, kind) => {
    box(cx - w / 2, cx + w / 2, GY, GY + 0.26, cz - d / 2, cz + d / 2, [1, 1, 1], M.LATERITE, { r: 0.01 });
    flat(cx - w / 2 + 0.06, cx + w / 2 - 0.06, cz - d / 2 + 0.06, cz + d / 2 - 0.06, GY + 0.265, M.EARTH, [0.7, 0.7, 0.7]);
    const y = GY + 0.27;
    if (kind === 'grow') { for (let x = cx - w / 2 + 0.3; x < cx + w / 2 - 0.2; x += 0.4) for (let z = cz - d / 2 + 0.3; z < cz + d / 2 - 0.2; z += 0.45) GARDEN_SLOTS.push({ x, y, z }); return; }
    for (let x = cx - w / 2 + 0.3; x < cx + w / 2 - 0.2; x += 0.4) for (let z = cz - d / 2 + 0.3; z < cz + d / 2 - 0.2; z += 0.45) {
      if (kind === 'chilli') { for (let k = 0; k < 14; k++) g.leaf(x, y + rr(0.05, 0.35), z, rr(0.06, 0.09), 0.035, rnd() * TAU, rr(-1, 0.6), [0.16, 0.32, 0.1]); for (let k = 0; k < 4; k++) g.ell(x + rr(-0.08, 0.08), y + rr(0.15, 0.32), z + rr(-0.08, 0.08), 0.012, 0.04, 0.012, rnd() < 0.6 ? [0.75, 0.06, 0.03] : [0.2, 0.45, 0.08], M.SHEET, 6, { rx: rr(-0.4, 0.4) }); }
      else if (kind === 'tomato') { g.cyl(x, y, z, 0.01, 0.75, 4, C.woodL, M.WOOD); for (let k = 0; k < 18; k++) g.leaf(x + rr(-0.06, 0.06), y + rr(0.1, 0.7), z + rr(-0.06, 0.06), rr(0.07, 0.11), 0.05, rnd() * TAU, rr(-1, 0.8), [0.18, 0.34, 0.1]); for (let k = 0; k < 4; k++) g.ell(x + rr(-0.1, 0.1), y + rr(0.2, 0.6), z + rr(-0.1, 0.1), 0.035, 0.032, 0.035, rnd() < 0.6 ? [0.8, 0.12, 0.05] : [0.4, 0.55, 0.12], M.SHEET, 8); }
      else if (kind === 'brinjal') { for (let k = 0; k < 10; k++) g.leaf(x, y + rr(0.05, 0.4), z, rr(0.1, 0.15), 0.08, rnd() * TAU, rr(-0.8, 0.4), [0.2, 0.3, 0.14]); g.ell(x + 0.06, y + 0.12, z, 0.035, 0.07, 0.035, [0.25, 0.08, 0.22], M.SHEET, 8, { rz: 0.4 }); }
      else { for (let k = 0; k < 9; k++) g.leaf(x, y + 0.01, z, rr(0.09, 0.14), 0.07, rnd() * TAU, -rr(0.2, 0.7), [0.14, 0.34, 0.08]); }
    }
  };
  bed(0.9, -13.3, 3.4, 1.15, 'chilli'); bed(0.9, -15.4, 3.4, 1.15, 'grow'); bed(5.3, -13.3, 3.4, 1.15, 'tomato'); bed(5.3, -15.4, 3.4, 1.15, 'grow');
  { const px0 = 3.4, px1 = 7.2, pz0 = -16.2, pz1 = -12.5, py = GY + 2.15; // pandal: posts, a bamboo grid, gourd vines and gourds
    for (const [x, z] of [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]]) { g.cyl(x, GY, z, 0.05, py - GY, 8, BAM, M.BAMBOO); sbox(x, (GY + py) / 2, z, 0.1, py - GY, 0.1); }
    for (let x = px0; x <= px1 + 0.01; x += 0.475) g.cyl(x, py, pz0, 0.018, pz1 - pz0, 5, BAM, M.BAMBOO, { rx: PI / 2 });
    for (let z = pz0; z <= pz1 + 0.01; z += 0.46) g.cyl(px0, py, z, 0.018, px1 - px0, 5, BAM, M.BAMBOO, { rz: -PI / 2 });
    for (let k = 0; k < 520; k++) g.leaf(rr(px0, px1), py + rr(0.0, 0.12), rr(pz0, pz1), rr(0.12, 0.2), rr(0.1, 0.16), rnd() * TAU, -rr(-0.3, 0.5), rnd() < 0.3 ? [0.3, 0.45, 0.12] : [0.18, 0.34, 0.1]);
    for (let k = 0; k < 14; k++) { const x = rr(px0 + 0.2, px1 - 0.2), z = rr(pz0 + 0.2, pz1 - 0.2), L = rr(0.25, 0.5); g.cyl(x, py - 0.04, z, 0.004, 0.06, 3, [0.3, 0.4, 0.1], M.WOOD); g.ell(x, py - 0.06 - L, z, 0.045, L, 0.045, [0.42, 0.55, 0.22], M.SHEET, 10); }
    for (const [x, z] of [[px0, pz0], [px1, pz1], [px0, pz1]]) for (let k = 0; k < 40; k++) g.leaf(x + rr(-0.08, 0.08), GY + rr(0.1, 2.1), z + rr(-0.08, 0.08), rr(0.1, 0.16), 0.09, rnd() * TAU, rr(-0.8, 0.8), [0.18, 0.34, 0.1]);
  }
  { const { x0, x1, z, y } = CLOTHLINE; for (const x of [x0, x1]) { g.cyl(x, GY, z, 0.045, y - GY + 0.12, 8, C.woodR, M.WOOD); g.box(x, y + 0.08, z, 0.08, 0.05, 0.3, C.woodR, M.WOOD); sbox(x, (GY + y) / 2, z, 0.1, y - GY, 0.1); }
    g.cyl(x0, y, z, 0.006, x1 - x0, 4, [0.85, 0.8, 0.7], M.WOOL, { rz: -PI / 2 }); }

  // ---- trees: real branching trunks with leaf clusters on the branch tips ----
  const BARK = [0.3, 0.24, 0.18];
  const limb = (a, b, r0, r1, col) => { const d = vsub(b, a), L = vlen(d); g.cyl(a[0], a[1], a[2], r0, L + 0.02, r0 > 0.2 ? 9 : 6, col, M.WOOD, { r2: r1, ry: -Math.atan2(d[2], d[0]), rz: -Math.acos(clamp(d[1] / L, -1, 1)), keepSeg: true, caps: false }); };
  const LF = LITE ? 0.5 : 1;
  function branchy(x, y, z, P) {
    const tip = e => { const R = P.leaf.blob * rr(0.8, 1.2), col = P.leaf.col;
      // a crown is a loose cluster of leaf balls, not one blob: smaller rounded clumps that each get their own leaves
      const nb = 5 + Math.floor(rnd() * 4);
      g.ell(e[0], e[1] + R * 0.2, e[2], R * 0.62, R * 0.48, R * 0.62, col.map(c => c * 0.72), M.CANOPY, 10, { lumpy: 0.15 }); CROWNS.push(e[0], e[1] + R * 0.2, e[2], R * 0.62, col[0] * 0.8, col[1] * 0.8, col[2] * 0.8, 0.77);
      for (let b = 0; b < nb; b++) { const a = b / nb * TAU + rr(-0.4, 0.4), d = R * rr(0.45, 0.7), bx = e[0] + Math.cos(a) * d, bz = e[2] + Math.sin(a) * d, by = e[1] + R * rr(0.05, 0.6), br = R * rr(0.38, 0.55), bc = col.map(c => c * rr(0.85, 1.2));
        g.ell(bx, by, bz, br, br * 0.82, br, bc, M.CANOPY, 10, { lumpy: 0.18 }); CROWNS.push(bx, by, bz, br, bc[0], bc[1], bc[2], 0.82); }
      for (let k = 0; k < Math.round(P.leaf.n * LF); k++) { const u = rnd() * TAU, v = rr(0.5, 1.05); g.leaf(e[0] + Math.cos(u) * R * v, e[1] + rr(-0.3, 0.75) * R, e[2] + Math.sin(u) * R * v, rr(0.8, 1.2) * P.leaf.L, P.leaf.L * 0.55, u + rr(-0.6, 0.6), rr(-1.0, 1.0), col.map(c => c * rr(1.0, 1.4))); }
      if (P.fruit) P.fruit.push([e[0], e[1] - R * 0.5, e[2]]); };
    const rec = (p, dir, len, r, depth) => {
      const e = vadd(p, vsc(dir, len)); limb(p, e, r, r * 0.7, P.bark || BARK);
      if (depth <= 0) { tip(e); return; }
      const n = P.kids + (rnd() < 0.4 ? 1 : 0);
      for (let i = 0; i < n; i++) { const az = rnd() * TAU, nd = vnorm(vadd(vadd(dir, [Math.cos(az) * P.spread * rr(0.6, 1.2), 0, Math.sin(az) * P.spread * rr(0.6, 1.2)]), [0, P.up, 0])); rec(e, nd, len * rr(0.62, 0.8), r * 0.66, depth - 1); }
    };
    for (let i = 0, nr = 4 + Math.floor(rnd() * 3); i < nr; i++) { const a = i / nr * TAU + rr(-0.3, 0.3), L = P.r * rr(2.2, 3.4), ex = x + Math.cos(a) * L, ez = z + Math.sin(a) * L;
      limb([x + Math.cos(a) * P.r * 0.4, y + P.r * 0.9, z + Math.sin(a) * P.r * 0.4], [ex, TH(ex, ez) - 0.05, ez], P.r * 0.42, P.r * 0.08, (P.bark || BARK).map(c => c * 0.9)); }
    let p = [x, y - 0.25, z], dir = vnorm([rr(-0.06, 0.06), 1, rr(-0.06, 0.06)]); const segs = 3, hs = P.h / segs;
    for (let i = 0; i < segs; i++) { const e = vadd(p, vsc(dir, hs)); limb(p, e, P.r * (1 - i * 0.17), P.r * (1 - (i + 1) * 0.17), P.bark || BARK); p = e; dir = vnorm(vadd(dir, [rr(-0.1, 0.1), 0, rr(-0.1, 0.1)])); }
    const n0 = P.kids + 1; for (let i = 0; i < n0; i++) { const az = i / n0 * TAU + rr(-0.3, 0.3); rec(p, vnorm([Math.cos(az) * P.spread, P.up + 0.35, Math.sin(az) * P.spread]), P.len, P.r * 0.6, P.depth - 1); }
    if (Math.abs(x) < 140 && Math.abs(z) < 140) sbox(x, y + 0.9, z, P.r * 1.6, 1.8, P.r * 1.6);
    return p;
  }
  const SPECIES = {
    ever: () => ({ h: rr(3.2, 5.5), r: 0.34, depth: 2, kids: 3, spread: 0.95, up: 0.45, len: 2.8, leaf: { col: [[0.07, 0.16, 0.05], [0.10, 0.20, 0.06], [0.08, 0.18, 0.08], [0.12, 0.21, 0.06]][(rnd() * 4) | 0], n: 8, L: 0.36, blob: 2.3 } }),
    mango: () => ({ h: 2.4, r: 0.3, depth: 3, kids: 2, spread: 1.05, up: 0.42, len: 2.0, leaf: { col: [0.10, 0.22, 0.07], n: 16, L: 0.28, blob: 1.25 }, fruit: [] }),
    jack: () => ({ h: 4.2, r: 0.33, depth: 3, kids: 2, spread: 0.8, up: 0.6, len: 1.8, leaf: { col: [0.12, 0.26, 0.08], n: 14, L: 0.26, blob: 1.15 }, fruit: [] }),
    guava: () => ({ h: 1.5, r: 0.12, depth: 3, kids: 2, spread: 0.95, up: 0.5, len: 1.1, leaf: { col: [0.22, 0.36, 0.1], n: 12, L: 0.16, blob: 0.7 }, bark: [0.55, 0.45, 0.35], fruit: [] })
  };
  function mango(x, z, s = 1) { const P = SPECIES.mango(); P.h *= s; P.len *= s; const top = branchy(x, GY, z, P); ORCHARD.push({ x, z, kind: 'mango', top: top[1] + 2.0 * s, r: 2.2 * s, tips: P.fruit }); }
  function jackfruit(x, z, s = 1) { const P = SPECIES.jack(); const top = branchy(x, GY, z, P);
    for (let k = 0; k < 7; k++) { const a = rnd() * TAU, y = GY + rr(1.4, 3.6) * s; g.ell(x + Math.cos(a) * 0.36 * s, y, z + Math.sin(a) * 0.36 * s, 0.17, 0.3, 0.17, [0.42, 0.48, 0.16], M.WOOL, 10, { lumpy: 0.08 }); }
    ORCHARD.push({ x, z, kind: 'jack', top: top[1] + 1.8, r: 2 * s }); }
  function guava(x, z) { const P = SPECIES.guava(); branchy(x, GY, z, P); for (const t of P.fruit.slice(0, 6)) g.ell(t[0], t[1], t[2], 0.035, 0.04, 0.035, [0.6, 0.66, 0.2], M.SHEET, 8); ORCHARD.push({ x, z, kind: 'guava', top: GY + 2.6, r: 1.4, tips: P.fruit }); }
  function coconut(x, z, h = 8.5, lean = [0.06, 0.03], y0 = GY) {
    const segs = 10, pts = []; for (let i = 0; i <= segs; i++) { const t = i / segs; pts.push([x + lean[0] * h * t * t * 1.4, y0 + h * t, z + lean[1] * h * t * t * 1.4]); }
    for (let i = 0; i < segs; i++) { const a = pts[i], b = pts[i + 1], d = vsub(b, a), L = vlen(d); g.push(a[0], a[1], a[2], 0, Math.atan2(d[2], d[1]), -Math.atan2(d[0], d[1])); g.cyl(0, 0, 0, 0.17 - i * 0.006, L + 0.02, 10, [0.45, 0.4, 0.33], M.BAMBOO); g.pop(); }
    sbox(x, y0 + 1, z, 0.34, 2, 0.34);
    const top = pts[segs];
    for (let f = 0; f < 15; f++) { const a = f / 15 * TAU + rr(-0.15, 0.15), droop = rr(0.2, 0.9), L = rr(2.6, 3.6);
      for (let k = 1; k <= 14; k += LITE ? 2 : 1) { const t = k / 14, out = t * L, y = top[1] + Math.sin(0.5 - droop * t * 1.6) * out * 0.6 - t * t * droop * 1.2, px = top[0] + Math.cos(a) * out, pz = top[2] + Math.sin(a) * out;
        for (const sd of [-1, 1]) g.leaf(px, y, pz, (1 - t * 0.6) * 0.6, 0.06, a + sd * 1.25, rr(0.4, 0.9), [0.2, 0.34, 0.1]); }
      g.cyl(top[0], top[1], top[2], 0.025, L * 0.95, 4, [0.42, 0.42, 0.18], M.WOOD, { ry: -a, rz: -(PI / 2 - 0.5 + droop * 0.6), keepSeg: true }); }
    for (let k = 0; k < 6; k++) { const a = rnd() * TAU; g.ell(top[0] + Math.cos(a) * 0.22, top[1] - 0.15, top[2] + Math.sin(a) * 0.22, 0.14, 0.15, 0.14, [0.42, 0.45, 0.15], M.WOOL, 10); }
    if (y0 === GY) ORCHARD.push({ x, z, kind: 'coconut', top: top[1], r: 0.4 });
  }
  function areca(x, z) { const y = TH(x, z), hh = rr(7, 10); g.cyl(x, y - 0.2, z, 0.09, hh, 6, [0.5, 0.46, 0.38], M.BAMBOO, { r2: 0.06 }); for (let f = 0; f < 8; f++) g.leaf(x, y + hh, z, 1.5, 0.35, f / 8 * TAU, rr(0.3, 0.8), [0.2, 0.34, 0.1]); }
  function banana(x, z) {
    for (let s = 0; s < 4; s++) { const bx = x + rr(-0.5, 0.5), bz = z + rr(-0.5, 0.5), h = rr(1.8, 2.8); g.cyl(bx, GY, bz, 0.12, h, 10, [0.42, 0.5, 0.25], M.BAMBOO, { r2: 0.09 }); if (s < 2) sbox(bx, GY + 1, bz, 0.22, 2, 0.22);
      for (let f = 0; f < 7; f++) { const a = rnd() * TAU, L = rr(1.2, 1.9); g.leaf(bx, GY + h - 0.1, bz, L, rr(0.4, 0.55), a, -rr(0.2, 1.1), [0.2, 0.42, 0.12]); }
      if (s === 0) { for (let k = 0; k < 18; k++) g.ell(bx + 0.18 + rr(-0.06, 0.06), GY + h - 0.55 - k * 0.025, bz + rr(-0.1, 0.1), 0.03, 0.09, 0.03, [0.45, 0.55, 0.15], M.SHEET, 6, { rz: 0.5 }); g.ell(bx + 0.2, GY + h - 1.0, bz, 0.07, 0.15, 0.07, [0.45, 0.12, 0.18], M.SHEET, 8); }
    }
  }
  function fern(x, z, s = 1) { const y0 = TH(x, z); for (let f = 0; f < 9; f++) { const a = f / 9 * TAU + rr(-0.2, 0.2), L = rr(0.5, 0.8) * s; for (let k = 1; k <= 7; k += LITE ? 2 : 1) { const t = k / 7, px = x + Math.cos(a) * L * t, pz = z + Math.sin(a) * L * t, py = y0 + Math.sin(t * 2.2) * 0.35 * s;
    for (const sd of [-1, 1]) g.leaf(px, py, pz, (1.1 - t) * 0.16 * s, 0.035 * s, a + sd * 1.3, rr(0.1, 0.5), [0.12, 0.3, 0.08]); } } }
  function rock(x, z, r, moss = 0.5, solid = true) { const y = TH(x, z); g.ell(x, y + r * 0.25, z, r * rr(1, 1.3), r * rr(0.55, 0.8), r * rr(0.9, 1.2), [0.4, 0.38, 0.34].map((c, i) => c * (1 - moss * [0.45, 0.2, 0.5][i])), M.STONE, 12, { lumpy: 0.22, ry: rnd() * TAU }); if (solid && r > 0.25) sbox(x, y + r * 0.35, z, r * 1.6, r * 0.7, r * 1.6); }

  // orchard and side garden (west): mango, jackfruit, guava; palms; banana
  mango(-16.0, 8.2, 1.05); mango(-16.6, -1.5, 0.95); jackfruit(-15.6, -10.0); guava(-13.4, 12.2); guava(-17.6, 2.6); guava(10.2, -15.6);
  for (const [x, z, h] of [[-18.9, 13.4, 9], [-18.6, 4.0, 8.2], [-18.9, -6.4, 9.4], [-13.4, -15.6, 7.8], [18.6, 6.6, 9.6], [18.4, -6.8, 8.4]]) coconut(x, z, h, [rr(-0.08, 0.08), rr(-0.06, 0.06)]);
  banana(-13.6, 3.8); banana(-17.8, -13.6); banana(10.8, -9.6);
  for (let i = 0; i < 18; i++) { const z = rr(-14, 12), x = rr(-13.2, -12.2); if (Math.abs(z - 7) < 1.2) continue; fern(x, z, rr(0.8, 1.2)); }
  for (const [x, z, r] of [[-12.8, -3.4, 0.5], [-13.2, -4.4, 0.3], [-12.5, 0.6, 0.35], [-13.0, 10.5, 0.42], [-10.2, -14.6, 0.32]]) rock(x, z, r, 0.8);

  // ---- the big twisted old tree in the front yard, with a long branch for the swing ----
  { const x = TWIST.x, z = TWIST.z, TB = [0.27, 0.21, 0.16];
    let p = [x, GY - 0.3, z], dir = [0.15, 1, -0.1];
    for (let i = 0; i < 5; i++) { const e = vadd(p, vsc(vnorm(dir), 0.9)); limb(p, e, 0.62 - i * 0.06, 0.58 - i * 0.07, TB); g.ell(e[0], e[1], e[2], 0.5 - i * 0.05, 0.25, 0.5 - i * 0.05, TB, M.WOOD, 10, { lumpy: 0.3 }); p = e; dir = vadd(dir, [Math.sin(i * 1.9) * 0.35, 0, Math.cos(i * 1.3) * 0.3]); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; limb([x, GY + 0.15, z], [x + Math.cos(a) * 1.3, GY - 0.25, z + Math.sin(a) * 1.3], 0.22, 0.06, TB); }
    sbox(x, GY + 1.5, z, 1.1, 3.0, 1.1);
    const sw = TWIST.branch; limb(p, sw[0], 0.36, 0.26, TB); limb(sw[0], sw[1], 0.26, 0.14, TB); limb(sw[1], vadd(sw[1], [-1.2, 0.5, 0.1]), 0.14, 0.06, TB);
    const P = { h: 0, r: 0.3, depth: 2, kids: 2, spread: 1.1, up: 0.5, len: 2.4, leaf: { col: [0.09, 0.2, 0.07], n: 14, L: 0.3, blob: 1.6 } };
    const rec = (q, d0, len, r, depth) => { const e = vadd(q, vsc(d0, len)); limb(q, e, r, r * 0.7, TB); if (depth <= 0) { const R = P.leaf.blob * rr(0.8, 1.2); g.ell(e[0], e[1] + R * 0.25, e[2], R, R * 0.7, R, P.leaf.col, M.CANOPY, 8, { lumpy: 0.2 }); CROWNS.push(e[0], e[1] + R * 0.25, e[2], R, P.leaf.col[0], P.leaf.col[1], P.leaf.col[2], 0.7); for (let k = 0; k < P.leaf.n * LF; k++) { const u = rnd() * TAU; g.leaf(e[0] + Math.cos(u) * R, e[1] + rr(-0.3, 0.7) * R, e[2] + Math.sin(u) * R, P.leaf.L, P.leaf.L * 0.55, u, rr(-1, 1), P.leaf.col.map(c => c * 1.3)); } return; }
      for (let i = 0; i < 3; i++) { const az = rnd() * TAU; rec(e, vnorm(vadd(d0, [Math.cos(az) * P.spread, P.up, Math.sin(az) * P.spread])), len * 0.72, r * 0.65, depth - 1); } };
    for (let i = 0; i < 4; i++) { const az = i / 4 * TAU + 0.6; rec(p, vnorm([Math.cos(az), 0.7, Math.sin(az)]), 2.6, 0.32, 2); }
    rec(sw[1], vnorm([-0.6, 0.8, 0.2]), 1.6, 0.14, 1);
  }

  // ---- grazing paddock by the cow shed: post-and-rail fence ----
  { const x0 = 12.6, x1 = 19.6, z0 = -10.2, z1 = -3.7, post = (x, z) => { g.box(x, GY + 0.6, z, 0.1, 1.2, 0.1, C.woodR, M.WOOD, { g: 1, r: 0.015 }); };
    const run = (a, b) => { const d = vsub(b, a), L = vlen(d), n = Math.max(1, Math.round(L / 2)); for (let i = 0; i <= n; i++) post(lerp(a[0], b[0], i / n), lerp(a[2], b[2], i / n));
      for (const y of [0.45, 0.95]) { g.push((a[0] + b[0]) / 2, GY + y, (a[2] + b[2]) / 2, -Math.atan2(d[2], d[0])); g.box(0, 0, 0, L, 0.07, 0.05, C.woodL, M.WOOD, { g: 0 }); g.pop(); }
      sbox((a[0] + b[0]) / 2, GY + 0.6, (a[2] + b[2]) / 2, Math.max(0.12, Math.abs(d[0])), 1.2, Math.max(0.12, Math.abs(d[2]))); };
    run([x0, 0, z1], [x1, 0, z1]); run([x0, 0, z0 + 0.4], [x0, 0, -6.6]); run([x0, 0, -5.0], [x0, 0, z1]);
    g.box(16, GY + 0.25, -7.2, 1.2, 0.45, 0.5, [0.55, 0.5, 0.44], M.STONE, { r: 0.03 }); sbox(16, GY + 0.22, -7.2, 1.2, 0.45, 0.5); }

  const tA = (dd) => pointAt(TERR.trail, dd);
  const SP = STREAM_PTS, near = (px, pz) => { let bi = 0, bd = 1e9; SP.forEach((p, i) => { const d = Math.hypot(p[0] - px, p[1] - pz); if (d < bd) { bd = d; bi = i; } }); return bi; };
  const mi = near(MILL.x, MILL.z), ms = SP[mi], md = vnorm([SP[mi + 1][0] - SP[mi - 1][0], 0, SP[mi + 1][1] - SP[mi - 1][1]]), perp = [-md[2], 0, md[0]];
  MILL.flow = md; MILL.perp = perp; MILL.hub = [ms[0] + perp[0] * 2.4, ms[2] + 0.12 + 1.55, ms[1] + perp[2] * 2.4]; MILL.c = [ms[0] + perp[0] * 7.5, ms[1] + perp[2] * 7.5];
  const TRAIL_CTRL = [[[0, 15.4], [0.4, 21], tA(28), tA(60), tA(95), tA(130), tA(152), [45, 178], [POND.x - 16, POND.z - 9], [POND.x - 10, POND.z - 6]],
    [[POND.x + 4, POND.z - 16], [110, 205], [150, 228], [190, 250], [MILL.c[0] - 6, MILL.c[1] - 4]],
    [[-7.5, -23], [-20, -31], [-40, -29], [-60, -17], [-78, -4], [BANYAN.x + 16, BANYAN.z - 2]],
    [[-7.5, -17.4], [-7.5, -23], [-17, -33], [-29, -47], [MARK.x + 3, MARK.z + 4], [-55, -80], [-72, -101], [LOOK.x + 5, LOOK.z + 7]]];
  for (const c of TRAIL_CTRL) TRAILS.push(smoothPts(c, 1.5));
  const nearTrail = (x, z, m) => { for (const t of TRAILS) for (let i = 0; i < t.length; i += 2) if (Math.abs(t[i][0] - x) < m && Math.abs(t[i][1] - z) < m) return true; return false; };
  const forestAt = (x, z) => { if (platD(x, z) < 18) return false; if (terrW(angOf(x, z), ddOf(x, z)) > 0.01) return false; if (Math.hypot(x - POND.x, z - POND.z) < POND.R + 24) return false;
    const s = streamNear(x, z); if (s && s.d < 7) return false; if (Math.hypot(x - BANYAN.x, z - BANYAN.z) < BANYAN.R + 6 || Math.hypot(x - MILL.c[0], z - MILL.c[1]) < 22 || Math.hypot(x - MARK.x, z - MARK.z) < 8 || Math.hypot(x - LOOK.x, z - LOOK.z) < 16) return false; return !nearTrail(x, z, 5); };
  // ---- the hill: near terrain (fine) and far ridges (coarse) ----
  const FOREST = {};
  const terrainGrid = (gb, x0, x1, z0, z1, st, mat, colOf, skip, lower, matOf) => {
    const nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), H = new Float32Array((nx + 1) * (nz + 1)), id = (i, j) => j * (nx + 1) + i;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st; H[id(i, j)] = TH(x, z) - (lower ? lower(x, z) : 0); }
    const V = new Map();
    const vtx = (i, j, m) => { const k = id(i, j), key = k * 64 + m; const got = V.get(key); if (got !== undefined) return got; const x = x0 + i * st, z = z0 + j * st;
      const hx = H[id(Math.min(nx, i + 1), j)] - H[id(Math.max(0, i - 1), j)], hz = H[id(i, Math.min(nz, j + 1))] - H[id(i, Math.max(0, j - 1))];
      const n = vnorm([-hx, 2 * st, -hz]); const v = gb.vert([x, H[k], z], n, colOf(x, z, H[k], m), x, z, m); V.set(key, v); return v; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const xa = x0 + i * st, za = z0 + j * st; if (skip(xa, za, xa + st, za + st)) continue;
      const m = matOf ? matOf(xa + st / 2, za + st / 2) : mat;
      const a = vtx(i, j, m), b = vtx(i + 1, j, m), c = vtx(i + 1, j + 1, m), d = vtx(i, j + 1, m); gb.idx.push(a, c, b, a, d, c); }
  };
  const inPlat = (x0, z0, x1, z1) => x0 >= PLAT.x0 - 1e-6 && x1 <= PLAT.x1 + 1e-6 && z0 >= PLAT.z0 - 1e-6 && z1 <= PLAT.z1 + 1e-6;
  const inCore = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].every(([x, z]) => { const a = angOf(x, z), dd = ddOf(x, z); return a > TERR.core0 + 0.01 && a < TERR.core1 - 0.01 && Math.abs(a - TERR.trail) > 3.2 * DEG && dd > TERR.d0 + 0.6 && dd < TERR.d0 + TERR.n * TERR.step - 0.6; });
  const NEAR = { x0: -174, x1: 474, z0: -172, z1: 302 }, NS = LITE ? 6 : 3;
  const gTerr = new GB(); g = gTerr;
  terrainGrid(gTerr, NEAR.x0, NEAR.x1, NEAR.z0, NEAR.z1, NS, M.GRASS, (x, z, h, m) => { if (m !== M.CANOPY) return [1, 1, 1]; const k = 0.8 + 0.4 * vnoise(x * 0.08, z * 0.08); return [0.07 * k, 0.15 * k, 0.05 * k]; },
    (a, b, c, d) => inPlat(a, b, c, d) || inCore(a, b, c, d), null, (x, z) => forestAt(x, z) ? M.CANOPY : M.GRASS);
  const gFar = new GB(); g = gFar;
  const FS = LITE ? 40 : 26, FR = 1300;
  terrainGrid(gFar, -FR, FR, -FR, FR, FS, M.CANOPY, (x, z, h) => { const k = 0.85 + 0.3 * vnoise(x * 0.01, z * 0.01); return h > 40 ? [0.08 * k, 0.17 * k, 0.09 * k] : [0.07 * k, 0.16 * k, 0.06 * k]; },
    (a, b, c, d) => a >= NEAR.x0 + FS && c <= NEAR.x1 - FS && b >= NEAR.z0 + FS && d <= NEAR.z1 - FS,
    (x, z) => (x > NEAR.x0 - 30 && x < NEAR.x1 + 30 && z > NEAR.z0 - 30 && z < NEAR.z1 + 30) ? 2.5 : 0);
  // the deep forest: a continuous, lumpy roof of tree crowns 8–15 m above the ground (blurred mask so the edges round off)
  { const st = NS, nx = Math.round((NEAR.x1 - NEAR.x0) / st), nz = Math.round((NEAR.z1 - NEAR.z0) / st), id = (i, j) => j * (nx + 1) + i;
    let mk = new Float32Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) mk[id(i, j)] = forestAt(NEAR.x0 + i * st, NEAR.z0 + j * st) ? 1 : 0;
    for (let pass = 0; pass < 2; pass++) { const o = new Float32Array(mk.length); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { let s = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii > nx || jj > nz) continue; s += mk[id(ii, jj)]; n++; } o[id(i, j)] = s / n * (mk[id(i, j)] > 0 ? 1 : 0.0); } mk = o; }
    FOREST.mask = mk; FOREST.st = st; FOREST.nx = nx; FOREST.nz = nz;
    const Hc = new Float32Array(mk.length), FD = new Float32Array(mk.length * 4); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = NEAR.x0 + i * st, z = NEAR.z0 + j * st, f = smooth(0.05, 0.9, mk[id(i, j)]), th = TH(x, z);
      Hc[id(i, j)] = th + f * (7 + 7 * vfbm(x * 0.05, z * 0.05) + 2.5 * vnoise(x * 0.35, z * 0.35)) - (f < 0.02 ? 1 : 0);
      const k = id(i, j) * 4; FD[k] = th; FD[k + 1] = mk[id(i, j)]; FD[k + 2] = Hc[id(i, j)]; FD[k + 3] = f; }
    // the ground, forest and crown heights on a grid, for the GPU (grass, ferns, trunks, shade under the trees)
    FIELD = { x0: NEAR.x0, z0: NEAR.z0, x1: NEAR.x1, z1: NEAR.z1, st, nx: nx + 1, nz: nz + 1, data: FD };
    const V = new Int32Array(mk.length).fill(-1), vt = (i, j) => { const k = id(i, j); if (V[k] >= 0) return V[k]; const x = NEAR.x0 + i * st, z = NEAR.z0 + j * st;
      const hx = Hc[id(Math.min(nx, i + 1), j)] - Hc[id(Math.max(0, i - 1), j)], hz = Hc[id(i, Math.min(nz, j + 1))] - Hc[id(i, Math.max(0, j - 1))], kk = 0.8 + 0.45 * vnoise(x * 0.06, z * 0.06);
      V[k] = gTerr.vert([x, Hc[k], z], vnorm([-hx, 2 * st, -hz]), [0.075 * kk, 0.17 * kk, 0.055 * kk], x, z, M.CANOPY); return V[k]; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (mk[id(i, j)] + mk[id(i + 1, j)] + mk[id(i, j + 1)] + mk[id(i + 1, j + 1)] < 0.02) continue;
      const a = vt(i, j), b = vt(i + 1, j), c = vt(i + 1, j + 1), d = vt(i, j + 1); gTerr.idx.push(a, c, b, a, d, c); } }
  // far forest canopy: rounded tree crowns all over the ridges
  srand(909);
  for (let i = 0; i < (LITE ? 260 : 700); i++) { const x = rr(-FR * 0.85, FR * 0.85), z = rr(-FR * 0.85, FR * 0.85); if (x > NEAR.x0 - 10 && x < NEAR.x1 + 10 && z > NEAR.z0 - 10 && z < NEAR.z1 + 10) continue;
    const r = rr(6, 13), y = TH(x, z); g.ell(x, y + r * 0.35, z, r, r * 0.7, r, [[0.07, 0.16, 0.05], [0.09, 0.19, 0.07], [0.06, 0.14, 0.07]][i % 3], M.CANOPY, 10, { lumpy: 0.25 }); }
  g = gNear;

  // ---- curved terraces down the front slope: stone retaining walls, rice and vegetable plots ----
  { const gT = gTerr, aStep = 1.4 * DEG, ranges = [[TERR.core0, TERR.trail - 2.6 * DEG], [TERR.trail + 2.6 * DEG, TERR.core1]];
    for (let k = 0; k < TERR.n; k++) {
      const dIn = TERR.d0 + k * TERR.step, dOut = dIn + TERR.step, y = treadH(k), yLow = k < TERR.n - 1 ? treadH(k + 1) : y - 2.5, crop = k % 4 === 3 ? 'veg' : 'rice';
      for (const [r0, r1] of ranges) {
        const n = Math.max(2, Math.ceil((r1 - r0) / aStep)), A = [], B = [];
        for (let i = 0; i <= n; i++) { const a = r0 + (r1 - r0) * i / n; A.push(pointAt(a, dIn)); B.push(pointAt(a, dOut)); }
        for (let i = 0; i < n; i++) {
          const a = [A[i][0], y, A[i][1]], b = [A[i + 1][0], y, A[i + 1][1]], c = [B[i + 1][0], y, B[i + 1][1]], d = [B[i][0], y, B[i][1]];
          const kc = 0.9 + 0.2 * vnoise(i * 0.4, k * 1.7);
          if (crop === 'rice') gT.quad(a, b, c, d, [0.12 * kc, 0.27 * kc, 0.06], M.RICE, [[a[0], a[2]], [b[0], b[2]], [c[0], c[2]], [d[0], d[2]]], [0, 1, 0]);
          else gT.quad(a, b, c, d, [0.62, 0.6, 0.58], M.EARTH, [[a[0], a[2]], [b[0], b[2]], [c[0], c[2]], [d[0], d[2]]], [0, 1, 0]);
          // the retaining wall on the outer edge, with a little bund on top
          const c2 = [c[0], yLow - 0.05, c[2]], d2 = [d[0], yLow - 0.05, d[2]], c3 = [c[0], y + 0.2, c[2]], d3 = [d[0], y + 0.2, d[2]];
          gT.quad(d2, c2, c3, d3, [0.3, 0.29, 0.26], M.STONE, [[0, 0], [1, 0], [1, 1], [0, 1]]);
          const inw = vsc(vnorm(vsub([A[i][0], 0, A[i][1]], [B[i][0], 0, B[i][1]])), 0.3);
          gT.quad(d3, c3, vadd(c3, inw), vadd(d3, inw), [0.5, 0.4, 0.3], M.EARTH, [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 1, 0]);
          // crops close to the trail get real plants
          const am = r0 + (r1 - r0) * (i + 0.5) / n; if (Math.abs(am - TERR.trail) < 14 * DEG && (!LITE || i % 2 === 0)) {
            for (let q = 0; q < (crop === 'rice' ? 9 : 5); q++) { const u = rnd(), v = rr(0.1, 0.9), px = lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), pz = lerp(lerp(a[2], b[2], u), lerp(d[2], c[2], u), v);
              if (crop === 'rice') for (let s = 0; s < 3; s++) gT.leaf(px, y, pz, rr(0.35, 0.5), 0.03, rnd() * TAU, -rr(1.0, 1.35), [0.3, 0.46, 0.12]);
              else for (let s = 0; s < 6; s++) gT.leaf(px, y, pz, rr(0.12, 0.2), 0.08, rnd() * TAU, -rr(0.2, 0.9), [0.16, 0.34, 0.09]); } }
        }
      }
    }
    // areca palms along the terrace edges by the trail
    srand(77); for (let k = 1; k < TERR.n; k += 3) for (const s of [-1, 1]) { const p = pointAt(TERR.trail + s * 4.5 * DEG, TERR.d0 + k * TERR.step + 1.5); areca(p[0], p[1]); }
  }

  // ---- footpaths: down the terraces to the pond and on to the mill; out of the back gate to the stone marker and the lookout ----
  const trailRibbon = (ctrl, w = 1.3) => { const pts = smoothPts(ctrl, 1.5); const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const l0 = [pts[i][0] - dz * w / 2, pts[i][1] + dx * w / 2], r0 = [pts[i][0] + dz * w / 2, pts[i][1] - dx * w / 2]; L.push([l0[0], TH(l0[0], l0[1]) + 0.06, l0[1]]); R.push([r0[0], TH(r0[0], r0[1]) + 0.06, r0[1]]); }
    for (let i = 0; i < n - 1; i++) gTerr.quad(L[i], R[i], R[i + 1], L[i + 1], [0.9, 0.9, 0.9], M.EARTH, [[L[i][0], L[i][2]], [R[i][0], R[i][2]], [R[i + 1][0], R[i + 1][2]], [L[i + 1][0], L[i + 1][2]]], [0, 1, 0]);
    return pts; };
  for (const c of TRAIL_CTRL) trailRibbon(c);

  // ---- the hillside forest: branching evergreens, ferns and mossy boulders (kept off the terraces, pond, stream and paths) ----
  const clear = (x, z, m) => { const d = platD(x, z); if (d < 6) return false; const a = angOf(x, z), dd = ddOf(x, z); if (terrW(a, dd) > 0.02) return false; if (Math.hypot(x - POND.x, z - POND.z) < POND.R + m + 4) return false;
    const s = streamNear(x, z); if (s && s.d < 4 + m) return false; if (Math.hypot(x - MILL.c[0], z - MILL.c[1]) < 12) return false; if (Math.hypot(x - MARK.x, z - MARK.z) < 6 || Math.hypot(x - LOOK.x, z - LOOK.z) < 12) return false;
    for (const t of TRAILS) for (let i = 0; i < t.length; i += 3) if (Math.abs(t[i][0] - x) < m + 2 && Math.abs(t[i][1] - z) < m + 2) return false; return true; };
  srand(321);
  const fmask = (x, z) => { const i = Math.round((x - NEAR.x0) / FOREST.st), j = Math.round((z - NEAR.z0) / FOREST.st); return (i < 0 || j < 0 || i > FOREST.nx || j > FOREST.nz) ? 0 : FOREST.mask[j * (FOREST.nx + 1) + i]; };
  for (let i = 0, made = 0; i < 9000 && made < (LITE ? 60 : 150); i++) { const x = rr(-150, 230), z = rr(-150, 280); if (!clear(x, z, 2.5) || fmask(x, z) > 0.4) continue; branchy(x, TH(x, z), z, SPECIES.ever()); made++; }
  for (let i = 0, made = 0; i < 9000 && made < (LITE ? 120 : 320); i++) { const x = rr(NEAR.x0 + 4, NEAR.x1 - 4), z = rr(NEAR.z0 + 4, NEAR.z1 - 4), fm = fmask(x, z); if (fm < 0.05 || fm > 0.7) continue; const y = TH(x, z), s = rr(0.8, 1.5), h = rr(2.5, 5) * s;
    g.cyl(x, y - 0.3, z, 0.18 * s, h, 6, [0.28, 0.24, 0.19], M.WOOD, { r2: 0.1 * s, keepSeg: true, caps: false });
    const col = [[0.07, 0.16, 0.05], [0.10, 0.20, 0.06], [0.08, 0.18, 0.08]][made % 3]; for (let k = 0; k < 3; k++) g.ell(x + rr(-1.2, 1.2) * s, y + h + rr(-0.4, 1.2) * s, z + rr(-1.2, 1.2) * s, rr(1.6, 2.4) * s, rr(1.2, 1.8) * s, rr(1.6, 2.4) * s, col.map(c => c * rr(0.85, 1.2)), M.CANOPY, 9, { lumpy: 0.22 }); made++; }
  for (let i = 0, made = 0; i < 3000 && made < (LITE ? 40 : 110); i++) { const x = rr(-110, 160), z = rr(-120, 220); if (!clear(x, z, 0.5)) continue; if (rnd() < 0.6) fern(x, z, rr(1, 1.6)); else rock(x, z, rr(0.3, 0.9), rr(0.5, 1), false); made++; }

  // ---- the pond: rocks, reeds, lotus leaves and lilies, a little wooden platform ----
  { const { x, z, R, wy } = POND, gP = new GB(); POND_GB = gP; gP.cyl(x, wy, z, R + 0.6, 0.01, 48, [0.04, 0.09, 0.08], M.WATER, { exact: true, keepSeg: true });
    srand(55); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + rr(-0.05, 0.05), r = R + rr(0.3, 1.4); rock(x + Math.cos(a) * r, z + Math.sin(a) * r, rr(0.25, 0.6), rr(0.4, 0.9), i % 3 === 0); }
    for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = R + rr(-0.6, 2.4), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, py = Math.max(TH(px, pz), wy);
      for (let k = 0; k < 7; k++) g.leaf(px, py, pz, rr(0.5, 0.9), 0.04, rnd() * TAU, -rr(1.05, 1.4), [0.26, 0.38, 0.12]); if (rnd() < 0.3) g.ell(px, py + 0.75, pz, 0.025, 0.09, 0.025, [0.35, 0.22, 0.1], M.WOOL, 6); }
    for (let i = 0; i < 36; i++) { const a = rnd() * TAU, r = rr(1.5, R - 1.5), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, s = rr(0.22, 0.45);
      gP.ell(px, wy + 0.012, pz, s, 0.008, s, [0.16, 0.32, 0.1], M.SHEET, 14); if (i % 4 === 0) { for (let p = 0; p < 6; p++) { const pa = p / 6 * TAU; gP.leaf(px, wy + 0.05, pz, 0.12, 0.06, pa, -0.7, [0.92, 0.6, 0.7]); } gP.ell(px, wy + 0.06, pz, 0.025, 0.02, 0.025, [0.95, 0.8, 0.3], M.SHEET, 8); } }
    // platform: from the shore near the path out over the water
    const sx = x - 10, sz = z - 6, dir = vnorm([x - sx, 0, z - sz]), side = [-dir[2], 0, dir[0]], L = 6, y0 = wy + 0.45, ry = -Math.atan2(dir[2], dir[0]);
    for (let i = 0; i < Math.round(L / 0.22); i++) { const t = i * 0.22 + 0.11, px = sx + dir[0] * t, pz = sz + dir[2] * t; g.box(px, y0, pz, 0.2, 0.05, 1.3, C.woodL, M.PLANK, { ry, g: 2, r: 0.008 }); }
    for (const t of [0.3, L / 2, L - 0.3]) for (const s of [-0.6, 0.6]) { const px = sx + dir[0] * t + side[0] * s, pz = sz + dir[2] * t + side[2] * s; g.cyl(px, wy - 1.0, pz, 0.07, y0 - wy + 1.0, 8, C.woodR, M.WOOD); }
    for (let t = 0; t < L; t += 0.5) sbox(sx + dir[0] * (t + 0.25), y0 - 0.1, sz + dir[2] * (t + 0.25), 1.0, 0.2, 1.0);
    POND.deck = [sx + dir[0] * (L - 0.8), y0 + 0.03, sz + dir[2] * (L - 0.8)];
  }

  // ---- the stream from the waterfall through the valley, and the water mill ----
  { const ys = SP.map(p => p[2] + 0.12);
    const pts = SP.map(p => [p[0], p[1]]), n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      L.push([pts[i][0] - dz * STREAM.w / 2, ys[i], pts[i][1] + dx * STREAM.w / 2]); R.push([pts[i][0] + dz * STREAM.w / 2, ys[i], pts[i][1] - dx * STREAM.w / 2]); }
    for (let i = 0; i < n - 1; i++) gTerr.quad(L[i], R[i], R[i + 1], L[i + 1], [0.05, 0.11, 0.09], M.WATER, [[L[i][0], L[i][2]], [R[i][0], R[i][2]], [R[i + 1][0], R[i + 1][2]], [L[i + 1][0], L[i + 1][2]]], [0, 1, 0]);
    srand(66); for (let i = 0; i < n; i += 2) for (const s of [-1, 1]) if (rnd() < 0.7) { const p = pts[i], a = pts[Math.min(n - 1, i + 1)], dx = a[0] - p[0], dz = a[1] - p[1], l = Math.hypot(dx, dz) || 1, o = STREAM.w / 2 + rr(0, 0.8);
      const rx = p[0] - dz / l * o * s, rz = p[1] + dx / l * o * s; g.ell(rx, ys[i] + 0.05, rz, rr(0.2, 0.7), rr(0.15, 0.4), rr(0.2, 0.6), [0.36, 0.36, 0.3], M.STONE, 10, { lumpy: 0.2 }); if (i % 6 === 0) fern(rx - dz / l * 1.2 * s, rz + dx / l * 1.2 * s, 1.3); }
    // the waterfall pouring off the ridge into the head of the stream
    const s0 = SP[0], s1 = SP[3], up = vnorm([s0[0] - s1[0], 0, s0[1] - s1[1]]), ftx = s0[0] + up[0] * 6, ftz = s0[1] + up[2] * 6, top = Math.max(TH(ftx + up[0] * 8, ftz + up[2] * 8), s0[2] + 38), side = [-up[2], 0, up[0]], W = 7;
    for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8, y0 = lerp(top, s0[2] + 0.2, t0), y1 = lerp(top, s0[2] + 0.2, t1), o0 = Math.sin(t0 * PI) * 2.2, o1 = Math.sin(t1 * PI) * 2.2;
      const a = [ftx + up[0] * (2 - o0) - side[0] * W / 2, y0, ftz + up[2] * (2 - o0) - side[2] * W / 2], b = [ftx + up[0] * (2 - o0) + side[0] * W / 2, y0, ftz + up[2] * (2 - o0) + side[2] * W / 2];
      const c = [ftx + up[0] * (2 - o1) + side[0] * W / 2, y1, ftz + up[2] * (2 - o1) + side[2] * W / 2], d = [ftx + up[0] * (2 - o1) - side[0] * W / 2, y1, ftz + up[2] * (2 - o1) - side[2] * W / 2];
      gFar.quad(a, b, c, d, [0.85, 0.9, 0.92], M.FALL, [[0, t0 * 6], [1, t0 * 6], [1, t1 * 6], [0, t1 * 6]]); }
    // the cliff behind the fall: stacked mossy rock from the pool up to the lip
    for (let y = s0[2] - 2, k = 0; y < top + 3; y += 5, k++) for (let q = -2; q <= 2; q++) gFar.ell(ftx + up[0] * (5 + rr(0, 3)) + side[0] * q * 4.5, y, ftz + up[2] * (5 + rr(0, 3)) + side[2] * q * 4.5, rr(4, 6.5), rr(3.5, 5), rr(4, 6.5), [0.3, 0.3, 0.25].map(c => c * rr(0.8, 1.1)), M.STONE, 10, { lumpy: 0.3 });
    for (let k = 0; k < 10; k++) gFar.ell(ftx + side[0] * rr(-10, 10) + up[0] * rr(2, 9), top + rr(0, 4), ftz + side[2] * rr(-10, 10) + up[2] * rr(2, 9), rr(4, 7), rr(3, 5), rr(4, 7), [0.08, 0.18, 0.07], M.CANOPY, 10, { lumpy: 0.3 });
    WATERFALL.p = [ftx, (top + s0[2]) / 2, ftz]; WATERFALL.top = top; WATERFALL.base = [s0[0], s0[2], s0[1]];
    // the mill house: stone base, plastered walls, a tiled gable roof, a door; the wheel itself turns (05e)
    const [cx, cz] = MILL.c, base = TH(cx, cz), ry = -Math.atan2(perp[2], perp[0]);
    g.push(cx, base, cz, ry);
    MILL.base = base; MILL.ry = ry;
    if (0) { g.box(0, -0.4, 0, 5.4, 1.4, 4.6, [1, 1, 1], M.STONE, { r: 0.03 }); g.box(0, 1.7, 0, 4.8, 2.8, 4.0, [0.86, 0.8, 0.68], M.PLASTER, { r: 0.03 });
    for (const s of [-1, 1]) { g.push(0, 3.1, s * 1.15, 0, s * 0.62, 0); g.box(0, 0.0, 0, 5.6, 0.08, 2.75, [1, 1, 1], M.TILE, { uvs: 1 }); g.pop(); }
    g.box(0, 3.95, 0, 5.7, 0.14, 0.2, [0.55, 0.24, 0.14], M.TILE, { r: 0.04 });
    for (const s of [-1, 1]) g.tri([s * 2.4, 3.1, -2.0], [s * 2.4, 3.1, 2.0], [s * 2.4, 3.9, 0], [0.86, 0.8, 0.68], M.PLASTER);
    g.box(-2.42, 1.2, 0.6, 0.06, 2.0, 0.9, C.woodD, M.PLANK, { g: 1 }); g.box(2.42, 1.9, 0, 0.06, 0.6, 0.8, C.wood, M.WOOD);
    }
    g.box(0, 1.6, 2.4, 0.3, 0.3, 1.0, C.beam, M.BEAM); // the axle housing toward the wheel
    g.pop();
    // a plank bridge across the stream by the mill
    const bi = Math.min(SP.length - 3, mi + 5), bp = SP[bi], bdir = perp, by = bp[2] + 0.75;
    for (let t = -2.6; t <= 2.6; t += 0.22) g.box(bp[0] + bdir[0] * t, by, bp[1] + bdir[2] * t, 0.2, 0.06, 1.2, C.woodL, M.PLANK, { ry: -Math.atan2(bdir[2], bdir[0]), g: 2 });
    for (let t = -2.4; t <= 2.4; t += 0.6) sbox(bp[0] + bdir[0] * t, by - 0.08, bp[1] + bdir[2] * t, 0.9, 0.2, 0.9);
  }

  // ---- the ancient stone marker on the back trail, and the lookout on the knoll ----
  { const y = TH(MARK.x, MARK.z); g.push(MARK.x, y, MARK.z, 0.6);
    g.box(0, 0.12, 0, 1.6, 0.24, 1.0, [0.42, 0.4, 0.36], M.STONE, { r: 0.03 }); g.box(0, 1.05, 0, 0.9, 1.7, 0.24, [0.5, 0.48, 0.42], M.STONE, { r: 0.05 });
    for (let k = 0; k < 3; k++) g.box(0, 0.55 + k * 0.48, 0.125, 0.72, 0.38, 0.02, [0.36, 0.34, 0.3], M.STONE, { r: 0.01 });
    g.ell(0, 1.95, 0, 0.42, 0.14, 0.13, [0.5, 0.48, 0.42], M.STONE, 12);
    for (let k = 0; k < 5; k++) g.ell(rr(-0.5, 0.5), 0.27, 0.35, 0.04, 0.03, 0.04, k % 2 ? [0.95, 0.6, 0.05] : [0.9, 0.2, 0.1], M.WOOL, 8);
    g.pop(); sbox(MARK.x, y + 0.9, MARK.z, 1.0, 1.8, 1.0);
    const ly = TH(LOOK.x, LOOK.z); g.box(LOOK.x, ly + 0.05, LOOK.z, 4.4, 0.3, 4.4, [0.44, 0.42, 0.38], M.STONE, { r: 0.04 }); sbox(LOOK.x, ly + 0.05, LOOK.z, 4.4, 0.3, 4.4);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rock(LOOK.x + Math.cos(a) * 3.4, LOOK.z + Math.sin(a) * 3.4, rr(0.4, 0.9), 0.7, false); }
    g.push(LOOK.x, ly + 0.2, LOOK.z, -0.7); for (const x of [-2, -1, 0, 1, 2]) g.box(x, 0.5, 2.1, 0.09, 1.0, 0.09, C.woodR, M.WOOD, { g: 1 }); g.box(0, 1.0, 2.1, 4.2, 0.08, 0.1, C.woodR, M.WOOD, { g: 0 });
    g.box(0, 0.42, -1.2, 1.6, 0.06, 0.4, C.woodL, M.PLANK, { g: 0 }); for (const x of [-0.7, 0.7]) g.box(x, 0.2, -1.2, 0.08, 0.4, 0.35, C.woodR, M.WOOD);
    g.box(1.9, 0.9, -1.9, 0.08, 1.8, 0.08, C.woodR, M.WOOD, { g: 1 }); g.box(2.1, 1.6, -1.9, 0.5, 0.18, 0.04, C.woodL, M.PLANK); g.pop();
  }

  // ---- the ancient banyan in its meadow: a huge trunk, a broad canopy, hanging aerial roots, a stone bench in the shade ----
  { srand(1902); const bx = BANYAN.x, bz = BANYAN.z, by = TH(bx, bz), bark = [0.36, 0.3, 0.24];
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = 1.2; g.cyl(bx + Math.cos(a) * r * 0.5, by - 0.3, bz + Math.sin(a) * r * 0.5, 0.9, 6.5, 12, bark.map(c => c * rr(0.85, 1.1)), M.WOOD, { r2: 0.6 }); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, L = rr(7, 10), e = [bx + Math.cos(a) * L, by + rr(7, 9), bz + Math.sin(a) * L]; limb([bx, by + 5.5, bz], e, 0.55, 0.22, bark);
      for (let k = 0; k < 3; k++) { const R = rr(3, 4.2), c = [e[0] + rr(-2, 2), e[1] + rr(0.5, 2.5), e[2] + rr(-2, 2)], col = [0.06, 0.19, 0.05].map(q => q * rr(0.85, 1.2)); g.ell(c[0], c[1], c[2], R, R * 0.6, R, col, M.CANOPY, 10, { lumpy: 0.2 }); CROWNS.push(c[0], c[1], c[2], R, col[0], col[1], col[2], 0.6); } }
    g.ell(bx, by + 10.5, bz, 7, 3.2, 7, [0.06, 0.19, 0.05], M.CANOPY, 12, { lumpy: 0.2 });
    BANYAN.roots = []; for (let i = 0; i < 46; i++) { const a = rr(0, TAU), d = rr(2.5, 10), x = bx + Math.cos(a) * d, z = bz + Math.sin(a) * d, top = by + rr(6.5, 8.5), gy = TH(x, z), reach = rnd() < 0.35;
      const bot = reach ? gy - 0.1 : top - rr(2.5, 5); g.cyl(x, bot, z, reach ? 0.07 : 0.025, top - bot, 5, bark.map(c => c * 0.95), M.WOOD, { r2: reach ? 0.05 : 0.02 }); if (reach) sbox(x, gy + 1, z, 0.14, 2, 0.14); else if (bot - gy > 1.0 && bot - gy < 3.2) BANYAN.roots.push([x, top, z, bot]); }
    sbox(bx, by + 2.5, bz, 3.0, 6, 3.0);
    BANYAN.bench = [bx + 5, TH(bx + 5, bz + 3), bz + 3]; const bb = BANYAN.bench; g.box(bb[0], bb[1] + 0.44, bb[2], 1.6, 0.08, 0.45, [0.55, 0.52, 0.47], M.STONE, { r: 0.02, ry: 0.6 }); for (const t of [-0.6, 0.6]) g.box(bb[0] + Math.cos(0.6) * t, bb[1] + 0.2, bb[2] - Math.sin(0.6) * t, 0.2, 0.42, 0.4, [0.5, 0.48, 0.43], M.STONE, { ry: 0.6 });
    sbox(bb[0], bb[1] + 0.24, bb[2], 1.4, 0.48, 1.0); }

  // ---- boulders and rock outcrops where the hill is steep, on the stream banks and round the waterfall ----
  { srand(4242); const NB = { x0: -170, x1: 470, z0: -168, z1: 298 };
    for (let z = NB.z0; z < NB.z1; z += 7) for (let x = NB.x0; x < NB.x1; x += 7) {
      const px = x + rr(-3, 3), pz = z + rr(-3, 3); if (platD(px, pz) < 6) continue; if (terrW(angOf(px, pz), ddOf(px, pz)) > 0.01) continue; if (nearTrail(px, pz, 3)) continue;
      if (Math.hypot(px - POND.x, pz - POND.z) < POND.R + 3) continue; const sN = streamNear(px, pz); if (sN && sN.d < STREAM.w * 0.5 + 0.8) continue;
      const sl = Math.hypot(TH(px + 1, pz) - TH(px - 1, pz), TH(px, pz + 1) - TH(px, pz - 1)) / 2;
      const steep = smooth(0.45, 0.9, sl), bank = sN ? smooth(7, 2.5, sN.d) : 0;
      if (rnd() > steep * 0.55 + bank * 0.5) continue;
      const big = rnd() < 0.25, r = big ? rr(1.1, 2.2) : rr(0.35, 0.9), near = Math.abs(px) < 140 && Math.abs(pz) < 140;
      rock(px, pz, r, rr(0.3, 0.9), near && r > 0.5);
      if (big) for (let k = 0; k < 3; k++) rock(px + rr(-r * 1.4, r * 1.4), pz + rr(-r * 1.4, r * 1.4), r * rr(0.25, 0.5), rr(0.4, 1), false); }
    if (WATERFALL.base) { const B = WATERFALL.base; for (let k = 0; k < 14; k++) { const a = rr(0, TAU), d = rr(3, 9); rock(B[0] + Math.cos(a) * d, B[2] + Math.sin(a) * d, rr(0.5, 1.6), 0.8, d > 4); } } }
  // ---- reed beds: round the pond edge and along both banks of the stream ----
  { srand(777);
    for (let i = 0; i < 150; i++) { const a = rr(0, TAU), d = POND.R + rr(-0.6, 1.4), x = POND.x + Math.cos(a) * d, z = POND.z + Math.sin(a) * d; REEDS.push(x, TH(x, z), z, rr(0.7, 1.3)); }
    for (let i = 2; i < STREAM_PTS.length - 1; i += 2) { const a = STREAM_PTS[i - 1], b = STREAM_PTS[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, p = STREAM_PTS[i];
      for (const s of [-1, 1]) { if (rnd() < 0.2) continue; const o = STREAM.w / 2 + rr(0.2, 1.2), x = p[0] - dz / l * o * s + rr(-0.5, 0.5), z = p[1] + dx / l * o * s + rr(-0.5, 0.5); REEDS.push(x, TH(x, z), z, rr(0.6, 1.1)); } } }

  g = gNear; GROUNDS_FAR_GB = gFar; GROUNDS_TERR_GB = gTerr;
  // ---- named places outside ----
  oarea('Well', WELL.x - 1.8, WELL.x + 1.8, WELL.z - 1.8, WELL.z + 1.8); oarea('Cow shed', SHED.x0, SHED.x1, SHED.z0 - 0.3, SHED.z1 + 0.3); oarea('Grazing paddock', 12.6, 19.6, -10.2, -3.7);
  oarea('Back garden', -9.6, 9.6, -17, -11.4); oarea('Orchard and side garden', -20, -9.4, -17, 15); oarea('East yard', 9.4, 20, -17, 15);
  oarea('Front yard', -20, 20, 11.4, 15); oarea('Hilltop clearing', PLAT.x0, PLAT.x1, PLAT.z0, PLAT.z1);
  const tarea = (n, test) => { oarea(n, -2000, 2000, -2000, 2000); AREAS[AREAS.length - 1].test = test; };
  tarea('The pond', (x, z) => Math.hypot(x - POND.x, z - POND.z) < POND.R + 12);
  tarea('Water mill', (x, z) => Math.hypot(x - MILL.c[0], z - MILL.c[1]) < 16);
  tarea('Banyan meadow', (x, z) => Math.hypot(x - BANYAN.x, z - BANYAN.z) < BANYAN.R + 4);
  tarea('Waterfall', (x, z) => Math.hypot(x - WATERFALL.p[0], z - WATERFALL.p[2]) < 40);
  tarea('The stream', (x, z) => { const s = streamNear(x, z); return s && s.d < 9; });
  tarea('Stone marker', (x, z) => Math.hypot(x - MARK.x, z - MARK.z) < 9);
  tarea('Hilltop lookout', (x, z) => Math.hypot(x - LOOK.x, z - LOOK.z) < 16);
  tarea('Terraces', (x, z) => terrW(angOf(x, z), ddOf(x, z)) > 0.3);
  tarea('Hillside forest', (x, z) => platD(x, z) < 330);
  tarea('Western Ghats ridges', () => true);
  return g;
}
const GROUNDS_GB = buildGrounds();
