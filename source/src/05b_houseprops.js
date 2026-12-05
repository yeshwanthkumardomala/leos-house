// ---------- house-wide movable things (world coordinates) ----------
function doorLeaf(g, W, H, dark) {
  const c = dark ? [0.40, 0.23, 0.11] : [0.46, 0.27, 0.13];
  g.box(-W / 2, H / 2, 0, W, H, 0.05, c, M.PLANK, { g: 1, r: 0.008 });
  for (const s of [-1, 1]) for (const y of [0.3, H / 2, H - 0.3]) g.box(-W / 2, y, s * 0.035, W - 0.08, 0.1, 0.025, C.wood, M.WOOD, { g: 0, r: 0.004 });
  for (const s of [-1, 1]) for (const y of [0.3, H - 0.3]) g.box(-0.13, y, s * 0.05, 0.24, 0.035, 0.008, C.metal, M.METAL);
  for (const s of [-1, 1]) { g.box(-W + 0.1, H * 0.48, s * 0.035, 0.07, 0.11, 0.01, C.metal, M.METAL);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.box(-W + 0.1 + Math.cos(a) * 0.045, H * 0.45 + Math.sin(a) * 0.045, s * 0.05, 0.012, 0.012, 0.012, C.metal, M.METAL); } }
}
function gateLeaf(g, W, H) { // wooden yard gate: frame, braces and vertical pickets
  const c = [0.42, 0.26, 0.14];
  for (const y of [0.18, H - 0.2]) g.box(-W / 2, y, 0, W, 0.09, 0.05, c, M.WOOD, { g: 0, r: 0.012 });
  g.box(-0.04, H / 2, 0, 0.08, H, 0.06, c, M.WOOD, { g: 1, r: 0.012 }); g.box(-W + 0.04, H / 2, 0, 0.08, H, 0.06, c, M.WOOD, { g: 1, r: 0.012 });
  const L = Math.hypot(W - 0.1, H - 0.4); g.push(-W / 2, H / 2, 0.035, 0, 0, Math.atan2(H - 0.4, W - 0.1)); g.box(0, 0, 0, L, 0.07, 0.03, c, M.WOOD, { g: 0 }); g.pop();
  for (let x = -0.12; x > -W + 0.08; x -= 0.12) { g.box(x, H / 2 + 0.03, -0.035, 0.07, H - 0.02, 0.025, c.map(v => v * 1.12), M.PLANK, { g: 1, r: 0.008 }); g.tri([x - 0.035, H + 0.04, -0.035], [x + 0.035, H + 0.04, -0.035], [x, H + 0.12, -0.035], c, M.WOOD); }
  g.box(-W + 0.12, H * 0.62, 0.05, 0.12, 0.04, 0.03, C.metal, M.METAL);
}
// a swinging door for every doorway the house builder made
DOORWAYS.forEach((dw, k) => {
  const leaves = dw.dbl ? [['a0', (dw.a1 - dw.a0) / 2], ['a1', (dw.a1 - dw.a0) / 2]] : [[dw.hinge, dw.a1 - dw.a0]];
  leaves.forEach(([hs, wd], li) => {
    const W = wd - 0.015, H = dw.h - 0.02, at = hs === 'a0' ? dw.a0 + 0.008 : dw.a1 - 0.008;
    const p = dw.ax === 'x' ? [at, dw.y0 + 0.01, dw.c] : [dw.c, dw.y0 + 0.01, at];
    const yaw = dw.ax === 'x' ? (hs === 'a0' ? PI : 0) : (hs === 'a0' ? PI / 2 : -PI / 2);
    // which way the leaf tip moves for +angle, measured along the wall normal
    const tip = a => [-Math.cos(yaw + a), Math.sin(yaw + a)]; // (x, z) of the leaf direction
    const d0 = tip(0), d1 = tip(0.01), dn = dw.ax === 'x' ? d1[1] - d0[1] : d1[0] - d0[0];
    const pos = Math.sign(dn) === Math.sign(dw.side);
    const mx = 1.75, open = Math.min(mx, dw.open);
    def('hdoor' + k + '_' + li, dw.name, 'part', [0, 0, 0], 0, g => dw.gate ? gateLeaf(g, W, H) : doorLeaf(g, W, H, k % 2),
      { world: true, parent: null, joint: { type: 'hinge', p, axis: [0, 1, 0], yaw, min: -mx, max: mx, start: pos ? open : -open, door: true, W },
        phys: { shapes: [SB(-W / 2, H / 2, 0, W, H, 0.06)] } });
  });
});

// ---- wall lanterns: they hang on their brackets; pull one to lift it off ----
WALL_LANTERNS.forEach((hk, i) => def('wlamp' + i, 'Lantern', 'floor', hk.slice(), 0, g => {
  g.ell(0, -0.012, 0, 0.012, 0.014, 0.004, C.metal, M.METAL, 8);
  g.cyl(0, -0.07, 0, 0.07, 0.05, 12, C.metal, M.METAL, { r2: 0.03 }); g.cyl(0, -0.25, 0, 0.055, 0.18, 12, [1.0, 0.72, 0.35], M.GLOW, { r2: 0.05 });
  g.cyl(0, -0.28, 0, 0.065, 0.03, 12, C.metal, M.METAL); g.ell(0, -0.18, 0, 0.012, 0.03, 0.012, [1.0, 0.75, 0.3], M.FLAME, 8);
}, { small: true, lamp: [0, -0.18, 0], lampK: 0.55, phys: { mass: 0.9, shapes: [SB(0, -0.15, 0, 0.13, 0.28, 0.13)] }, hangOpt: { anchor: hk.slice(), pivot: [0, -0.02, 0], len: 0.02, pick: true }, world: true }));

// ---- window shutters: two leaves each, folded open against the wall; tap to close them ----
SHUTTERS.forEach((sh, k) => {
  const W = (sh.a1 - sh.a0) / 2 - 0.01;
  for (const hs of ['a0', 'a1']) {
    const at = hs === 'a0' ? sh.a0 : sh.a1, p = sh.ax === 'x' ? [at, sh.y0, sh.c] : [sh.c, sh.y0, at];
    const yaw = sh.ax === 'x' ? (hs === 'a0' ? PI : 0) : (hs === 'a0' ? PI / 2 : -PI / 2);
    const dv = [Math.sin(yaw), Math.cos(yaw)], nv = sh.ax === 'x' ? [0, sh.ext] : [sh.ext, 0], sg = dv[0] * nv[0] + dv[1] * nv[1] > 0 ? 1 : -1, open = sg * PI * 0.97;
    def('shut' + k + hs, 'Shutter', 'part', [0, 0, 0], 0, g => {
      g.box(-W / 2, sh.h / 2, 0, W, sh.h, 0.035, C.wood, M.PLANK, { g: 1, r: 0.006 });
      for (const y of [0.12, sh.h - 0.12]) g.box(-W / 2, y, sg * 0.022, W - 0.04, 0.07, 0.012, C.woodD, M.WOOD, { g: 0, sharp: true });
      for (let i = 1; i < 6; i++) g.box(-W / 2, sh.h * i / 6, -sg * 0.02, W - 0.06, 0.02, 0.012, C.woodD, M.WOOD, { g: 0, rx: 0.4, sharp: true });
    }, { world: true, parent: null, joint: { type: 'hinge', p, axis: [0, 1, 0], yaw, min: Math.min(0, open), max: Math.max(0, open), start: open, shutter: true, W }, phys: { shapes: [SB(-W / 2, sh.h / 2, 0, W, sh.h, 0.04)] } });
  }
});

// ---- courtyard and veranda furniture ----
function bench(g, L, cushions) {
  srand(L * 100 | 0);
  for (let i = 0; i < 4; i++) g.box(0, 0.44, -0.16 + i * 0.1, L, 0.035, 0.085, C.woodR, M.WOOD, { g: 0, r: 0.01 });
  for (const s of [-1, 1]) {
    g.box(s * (L / 2 - 0.05), 0.22, -0.15, 0.07, 0.44, 0.07, C.woodR, M.WOOD, { g: 1, r: 0.015 });
    g.box(s * (L / 2 - 0.05), 0.45, 0.2, 0.07, 0.9, 0.07, C.woodR, M.WOOD, { g: 1, r: 0.015 });
    g.box(s * (L / 2 - 0.05), 0.65, 0.0, 0.08, 0.05, 0.48, C.woodR, M.WOOD, { g: 2, r: 0.015 });
    g.box(s * (L / 2 - 0.05), 0.12, 0.02, 0.05, 0.05, 0.38, C.woodR, M.WOOD, { g: 2 });
  }
  for (let i = 0; i < Math.round(L / 0.16); i++) g.box(-L / 2 + 0.14 + i * 0.16, 0.7, 0.21, 0.06, 0.42, 0.025, C.woodR, M.WOOD, { g: 1, r: 0.008 });
  g.box(0, 0.92, 0.21, L, 0.06, 0.05, C.woodR, M.WOOD, { g: 0, r: 0.015 });
  g.box(0, 0.47, 0.04, L - 0.2, 0.05, 0.4, [0.80, 0.74, 0.60], M.CUSHION, { r: 0.02 });
  (cushions || []).forEach(([x, col]) => { g.push(x, 0.66, 0.12, 0, -0.35, 0); g.ell(0, 0, 0, 0.17, 0.15, 0.06, col, M.CUSHION, 12); g.pop(); });
}
const BENCH_SH = L => [SB(0, 0.44, 0.0, L, 0.05, 0.42), SB(0, 0.65, 0.22, L, 0.55, 0.06), SB(-L / 2 + 0.05, 0.22, 0, 0.08, 0.44, 0.42), SB(L / 2 - 0.05, 0.22, 0, 0.08, 0.44, 0.42)];
[['bench1', [-4.55, 0, 1.4], PI / 2 + PI, 1.5], ['bench2', [4.55, 0, -1.8], PI / 2, 1.5], ['bench3', [-3.2, 0, HS + 0.55], PI, 1.6], ['bench4', [3.4, 0, -HS - 0.55], 0, 1.6], ['bench5', [-2.0, 0, -GR + 0.45], PI, 1.4], ['bench6', [-2.0, FL[1], HS - 0.45], 0, 1.5]].forEach(([n, p, ry, L], i) =>
  def(n, 'Bench', 'floor', p, ry, g => bench(g, L, [[-L / 2 + 0.35, [0.32, 0.40, 0.24]], [L / 2 - 0.4, [0.62, 0.22, 0.16]]]), { world: true, solid: true, phys: { mass: 22, furn: true, shapes: BENCH_SH(L) }, surfaces: [{ x0: -L / 2, x1: L / 2, z0: -0.2, z1: 0.2, y: 0.5 }] }));

function potPlant(g, r, h, seed, big) {
  srand(seed);
  const col = rnd() < 0.5 ? C.clay : [0.55, 0.30, 0.18];
  g.surface(18, 10, (u, v) => { const a = u * TAU, rad = r * (0.72 + 0.5 * Math.sin(Math.min(1, v * 1.05) * 2.6) * 0.6 + (v > 0.9 ? 0.12 : 0)); return [Math.cos(a) * rad, v * h, Math.sin(a) * rad]; }, col, M.CLAY, { exact: true, flip: true, uv: (u, v) => [u * 4, v * 2] });
  g.cyl(0, h * 0.92, 0, r * 0.86, 0.02, 14, [0.25, 0.18, 0.12], M.PAINT, { exact: true });
  const n = big ? 70 : 40;
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, rad = rnd() * r * 0.6;
    g.leaf(Math.cos(a) * rad, h * 0.92, Math.sin(a) * rad, rr(0.18, 0.36) * (big ? 1.4 : 1), rr(0.09, 0.15) * (big ? 1.3 : 1), a + rr(-0.3, 0.3), -rr(0.25, 1.2), rnd() < 0.3 ? [0.36, 0.5, 0.16] : [0.2, 0.38, 0.13]);
  }
}
const POTS = [[-4.5, -4.5, 0.2, 0.42], [4.5, -4.5, 0.22, 0.46], [-4.5, 4.5, 0.2, 0.42], [4.5, 4.5, 0.24, 0.5], [-2.0, -3.45, 0.16, 0.34], [2.0, 3.45, 0.16, 0.34], [-3.45, -2.0, 0.16, 0.36], [3.45, 2.0, 0.17, 0.36], [0.0, -3.45, 0.15, 0.32], [-3.45, 2.2, 0.15, 0.32],
  [-2.2, HS + 0.5, 0.24, 0.5], [2.2, HS + 0.5, 0.24, 0.5], [-6.0, HS + 0.55, 0.2, 0.42], [5.6, HS + 0.5, 0.2, 0.42], [-1.9, -HS - 0.5, 0.2, 0.42], [5.2, -HS - 0.5, 0.2, 0.42], [-3.6, 5.6, 0.18, 0.38]];
POTS.forEach(([x, z, r, h], i) => def('pot' + i, 'Potted plant', 'floor', [x, 0, z], rr(0, TAU), g => potPlant(g, r, h, 300 + i, r > 0.21), { world: true, small: true, phys: { mass: 6 + r * 30, shapes: [SC(0, 0, 0, r * 0.95, h)] } }));
// upstairs pots on the gallery
[[-4.5, -4.5], [4.5, -4.5], [4.5, 4.5], [-4.5, 4.5], [-8.4, 4.4], [-4.6, -2.0], [-8.4, -4.4]].forEach(([x, z], i) => def('upot' + i, 'Potted plant', 'floor', [x, FL[1], z], rr(0, TAU), g => potPlant(g, 0.18, 0.38, 400 + i, false), { world: true, small: true, phys: { mass: 8, shapes: [SC(0, 0, 0, 0.17, 0.38)] } }));
// a big water pot by the front door
def('waterpot', 'Water pot', 'floor', [3.6, 0, HS + 0.6], 0, g => {
  srand(9); g.surface(22, 14, (u, v) => { const a = u * TAU, rad = 0.12 + 0.26 * Math.sin(Math.min(1, v) * 2.9) + (v > 0.92 ? 0.05 : 0); return [Math.cos(a) * rad, v * 0.78, Math.sin(a) * rad]; }, [0.52, 0.36, 0.24], M.CLAY, { exact: true, flip: true, uv: (u, v) => [u * 4, v * 2] });
}, { world: true, small: true, phys: { mass: 25, shapes: [SC(0, 0, 0, 0.36, 0.78)] } });
// a chest on the front veranda
def('vchest', 'Chest', 'floor', [-5.2, 0, HS + 0.45], PI, g => {
  srand(51); g.box(0, 0.24, 0, 0.8, 0.44, 0.45, C.woodR, M.PLANK, { g: 0, r: 0.012 }); g.box(0, 0.48, 0, 0.83, 0.06, 0.48, C.wood, M.WOOD, { g: 0, r: 0.015 });
  for (const x of [-0.28, 0.28]) g.box(x, 0.25, 0, 0.045, 0.5, 0.47, C.metal, M.METAL);
}, { world: true, solid: true, phys: { mass: 18, furn: true }, surfaces: [{ x0: -0.4, x1: 0.4, z0: -0.22, z1: 0.22, y: 0.51 }] });

// ---- the courtyard swing on chains, and two brass hanging lamps ----
def('swing', 'Swing', 'floor', [-4.05, 0.5, -0.6], 0, g => {
  srand(71); const L = 1.3;
  for (let i = 0; i < 5; i++) g.box(-0.2 + i * 0.1, 0, 0, 0.085, 0.04, L, C.woodR, M.WOOD, { g: 2, r: 0.01 });
  for (const s of [-1, 1]) { g.box(0, -0.03, s * (L / 2 - 0.04), 0.52, 0.06, 0.07, C.woodR, M.WOOD, { g: 0, r: 0.015 }); g.box(0.22, 0.28, s * (L / 2 - 0.04), 0.06, 0.56, 0.06, C.woodR, M.WOOD, { g: 1, r: 0.015 }); g.box(0, 0.2, s * (L / 2 - 0.04), 0.48, 0.05, 0.06, C.woodR, M.WOOD, { g: 0 }); }
  for (let i = 0; i < 7; i++) g.box(0.24, 0.3, -L / 2 + 0.16 + i * 0.165, 0.025, 0.42, 0.05, C.woodR, M.WOOD, { g: 1 });
  g.box(0.24, 0.55, 0, 0.06, 0.05, L, C.woodR, M.WOOD, { g: 2, r: 0.015 });
  g.box(0, 0.04, 0, 0.44, 0.05, L - 0.12, [0.80, 0.74, 0.60], M.CUSHION, { r: 0.02 });
  for (const [z, col] of [[-0.35, [0.33, 0.42, 0.25]], [0.05, [0.62, 0.22, 0.16]], [0.38, [0.80, 0.70, 0.52]]]) { g.push(0.15, 0.22, z, -PI / 2, 0, -0.35); g.ell(0, 0, 0, 0.15, 0.14, 0.055, col, M.CUSHION, 12); g.pop(); }
}, { world: true, small: false, phys: { mass: 14, shapes: [SB(0, 0.0, 0, 0.5, 0.08, 1.3), SB(0.22, 0.3, 0, 0.06, 0.55, 1.3)] },
  hangOpt: { chain: true, points: [{ anchor: [-4.05, 2.97, -1.18], pivot: [0, 0.02, -0.58] }, { anchor: [-4.05, 2.97, -0.02], pivot: [0, 0.02, 0.58] }] } });
[[4.0, -4.0], [-4.0, 4.0], [4.0, 4.0]].forEach(([x, z], i) => def('brasslamp' + i, 'Brass lamp', 'floor', [x, 2.97 - 0.9 - 0.12, z], 0, g => {
  srand(90 + i); g.cyl(0, 0, 0, 0.12, 0.05, 16, C.brass, M.METAL, { r2: 0.15 }); g.cyl(0, -0.06, 0, 0.04, 0.06, 12, C.brass, M.METAL, { r2: 0.12 });
  g.ell(0, 0.07, 0, 0.012, 0.035, 0.012, [1.0, 0.75, 0.3], M.FLAME, 8);
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; g.box(Math.cos(a) * 0.08, 0.08, Math.sin(a) * 0.08, 0.006, 0.12, 0.006, C.brass, M.METAL, { rz: Math.cos(a) * 0.5, rx: -Math.sin(a) * 0.5 }); }
}, { world: true, small: true, lamp: [0, 0.08, 0], phys: { mass: 1.5, shapes: [SB(0, 0.0, 0, 0.26, 0.14, 0.26)] }, hangOpt: { chain: true, anchor: [x, 2.97, z], pivot: [0, 0.12, 0], len: 0.9 } }));
