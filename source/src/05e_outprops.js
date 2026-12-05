// ---------- movable things outside: well bucket, hay, fruit, firewood, stream stones, garden tools ----------
// The well bucket hangs on its rope from the pulley; tap the crank to lower it into the water or wind it back up.
const WELL_ROPE = { up: 0.5, down: 4.05, len: 0.5, target: 0.5 };
F('wellbucket', 'Well bucket', [WELL.x, WELL.pulley[1] - 0.12 - WELL_ROPE.up - 0.42, WELL.z], 0, g => {
  g.cyl(0, 0, 0, 0.15, 0.3, 16, [0.52, 0.5, 0.46], M.METAL, { r2: 0.18, caps: false }); g.cyl(0, 0.001, 0, 0.15, 0.01, 16, [0.4, 0.38, 0.35], M.METAL);
  for (const y of [0.03, 0.28]) g.cyl(0, y, 0, 0.155 + y * 0.1, 0.02, 16, [0.4, 0.38, 0.34], M.METAL, { caps: false });
  for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; g.ell(Math.cos(a) * 0.17, 0.3 + Math.sin(a) * 0.12, 0, 0.008, 0.008, 0.008, C.metal, M.METAL, 6); }
}, { small: true, phys: { mass: 2.2, shapes: [SC(0, 0, 0, 0.17, 0.3)] }, hangOpt: { anchor: [WELL.x, WELL.pulley[1] - 0.12, WELL.z], pivot: [0, 0.42, 0], len: WELL_ROPE.up, string: true } });
F('wellcrank', 'Well crank', [WELL.x + 1.1, WELL.pulley[1] + 0.12, WELL.z], 0, g => {
  g.cyl(0, 0, 0, 0.03, 0.1, 8, C.metal, M.METAL, { rz: -PI / 2 }); g.box(0.11, -0.12, 0, 0.03, 0.28, 0.04, C.metal, M.METAL); g.cyl(0.11, -0.26, 0, 0.025, 0.16, 8, C.woodL, M.WOOD, { rz: -PI / 2 });
}, { static: true });

// hay bales: heavy, they slide rather than lift
const bale = g => { g.box(0, 0.22, 0, 0.9, 0.44, 0.46, [0.62, 0.48, 0.22], M.STRAW, { r: 0.04 }); for (const x of [-0.25, 0.25]) g.box(x, 0.22, 0, 0.012, 0.46, 0.48, [0.45, 0.32, 0.16], M.WOOL); };
[[14.2, GY + 0.1, -13.6, 0.1], [15.3, GY + 0.1, -13.7, -0.05], [14.7, GY + 0.54, -13.65, 0.05], [18.0, GY + 0.1, -11.6, 1.5], [11.4, GY, -12.4, 0.6], [12.2, GY, -13.2, -0.4]].forEach(([x, y, z, ry], i) =>
  F('hay' + i, 'Hay bale', [x, y, z], ry, bale, { solid: true, phys: { mass: 24, shapes: [SB(0, 0.22, 0, 0.9, 0.44, 0.46)] } }));

// fruit: some on the ground, some still hanging in the trees (pull to pick)
const mangoG = (g, ripe) => { g.ell(0, 0.06, 0, 0.05, 0.065, 0.045, ripe ? [0.82, 0.52, 0.08] : [0.38, 0.5, 0.12], M.SHEET, 10, { rz: 0.3 }); g.cyl(0, 0.12, 0, 0.004, 0.03, 4, [0.3, 0.22, 0.1], M.WOOD); };
const jackG = g => { g.ell(0, 0.28, 0, 0.17, 0.28, 0.16, [0.44, 0.5, 0.16], M.WOOL, 12, { lumpy: 0.06 }); };
const coconutG = g => { g.ell(0, 0.13, 0, 0.13, 0.13, 0.12, [0.42, 0.34, 0.16], M.WOOL, 12, { lumpy: 0.08 }); };
srand(611);
ORCHARD.forEach((t, ti) => {
  if (t.kind === 'mango') {
    for (let k = 0; k < 4; k++) { const a = rnd() * TAU, r = rr(0.8, 2.0); F(`mango${ti}_${k}`, 'Mango', [t.x + Math.cos(a) * r, GY, t.z + Math.sin(a) * r], rnd() * TAU, g => mangoG(g, true), { small: true, phys: { mass: 0.3, shapes: [SB(0, 0.06, 0, 0.09, 0.11, 0.09)] } }); }
    for (let k = 0; k < 5; k++) { const a = rnd() * TAU, r = rr(1.0, t.r * 0.85), ax = [t.x + Math.cos(a) * r, t.top - rr(1.2, 1.6), t.z + Math.sin(a) * r];
      F(`hmango${ti}_${k}`, 'Mango', [ax[0], ax[1] - 0.2, ax[2]], rnd() * TAU, g => mangoG(g, k % 2 === 0), { small: true, phys: { mass: 0.3, shapes: [SB(0, 0.06, 0, 0.09, 0.11, 0.09)] }, hangOpt: { anchor: ax, pivot: [0, 0.14, 0], len: 0.06, string: true, pick: true } }); }
  } else if (t.kind === 'jack') {
    F(`jack${ti}`, 'Jackfruit', [t.x + 1.1, GY, t.z + 0.6], 1.2, jackG, { solid: true, phys: { mass: 9, shapes: [SB(0, 0.28, 0, 0.3, 0.56, 0.3)] } });
    for (let k = 0; k < 2; k++) { const a = k * 2.4 + 0.6, ax = [t.x + Math.cos(a) * 0.45, GY + 2.1 + k * 0.5, t.z + Math.sin(a) * 0.45];
      F(`hjack${ti}_${k}`, 'Jackfruit', [ax[0], ax[1] - 0.62, ax[2]], 0, jackG, { solid: true, phys: { mass: 9, shapes: [SB(0, 0.28, 0, 0.3, 0.56, 0.3)] }, hangOpt: { anchor: ax, pivot: [0, 0.56, 0], len: 0.05, string: true, pick: true } }); }
  } else if (t.kind === 'coconut') {
    const n = ti % 2 ? 2 : 1; for (let k = 0; k < n; k++) F(`coco${ti}_${k}`, 'Coconut', [t.x + rr(-1.2, 1.2), GY, t.z + rr(-1.2, 1.2)], rnd() * TAU, coconutG, { small: true, phys: { mass: 1.4, shapes: [SB(0, 0.13, 0, 0.22, 0.25, 0.22)] } });
  }
});

// firewood by the back veranda (the kitchen stove needs it)
for (let i = 0; i < 12; i++) { const row = Math.floor(i / 4), k = i % 4;
  F('log' + i, 'Firewood', [-4.6 + k * 0.16 + (row % 2) * 0.08, GY + 0.065 + row * 0.12, -12.2], 0, g => { g.cyl(-0.3, 0, 0, 0.06, 0.6, 9, [0.42, 0.3, 0.2], M.WOOD, { rz: -PI / 2 }); g.cyl(-0.302, 0, 0, 0.05, 0.604, 9, [0.66, 0.5, 0.32], M.WOOD, { rz: -PI / 2, caps: true }); },
    { small: true, phys: { mass: 2.2, shapes: [SB(0, 0, 0, 0.6, 0.12, 0.12)] }, ry: PI / 2 });
}

// loose stones on the pond shore: push them in and they sink
srand(57);
[[200, 0.22, 18], [206, 0.16, 9], [214, 0.26, 25], [220, 0.14, 7], [226, 0.12, 5], [232, 0.2, 14]].forEach(([deg, r, m], i) => {
  const a = deg * DEG, x = POND.x + Math.cos(a) * (POND.R + 1.2), z = POND.z + Math.sin(a) * (POND.R + 1.2);
  F('rock' + i, 'Pond stone', [x, TH(x, z) + 0.02, z], rnd() * TAU, g => g.ell(0, r * 0.7, 0, r * 1.2, r * 0.7, r, [0.36, 0.36, 0.32], M.STONE, 12, { lumpy: 0.15 }), { solid: true, phys: { mass: m, shapes: [SB(0, r * 0.7, 0, r * 2.1, r * 1.35, r * 1.8)] } });
});

// the water mill's wheel: the stream turns it; grab it to stop it
{ const ry = Math.atan2(-MILL.perp[2], MILL.perp[0]);
  def('millwheel', 'Water wheel', 'part', [0, 0, 0], 0, g => { g.push(0, 0, 0, ry);
    for (const s of [-0.42, 0.42]) { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.push(s, Math.sin(a) * 1.92, Math.cos(a) * 1.92, 0, a, 0); g.box(0, 0, 0, 0.08, 0.14, 0.52, C.woodR, M.WOOD, { g: 2 }); g.pop(); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(s, Math.sin(a) * 0.95, Math.cos(a) * 0.95, 0, a, 0); g.box(0, 0, 0, 0.07, 1.9, 0.09, C.woodR, M.WOOD, { g: 1 }); g.pop(); } }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.push(0, Math.sin(a) * 1.98, Math.cos(a) * 1.98, 0, a, 0); g.box(0, 0, 0, 0.92, 0.34, 0.04, C.woodL, M.PLANK, { g: 0 }); g.pop(); }
    g.cyl(-0.6, 0, 0, 0.12, 1.2, 12, C.beam, M.WOOD, { rz: -PI / 2 }); g.pop(); },
    { world: true, parent: null, noCollide: true, joint: { type: 'hinge', p: MILL.hub.slice(), axis: MILL.perp.slice(), yaw: 0, min: -1e9, max: 1e9, start: 0, drive: 0.85 } });
}
// a second swing hangs from the old tree's long branch (ropes)
{ const sw = OBJ_DEFS.find(d => d.name === 'swing'), A = TWIST.anchors;
  F('treeswing', 'Tree swing', [(A[0][0] + A[1][0]) / 2, GY + 0.55, (A[0][2] + A[1][2]) / 2], PI / 2, sw.build,
    { phys: { mass: 14, shapes: [SB(0, 0.0, 0, 0.5, 0.08, 1.3), SB(0.22, 0.3, 0, 0.06, 0.55, 1.3)] }, hangOpt: { string: true, points: [{ anchor: A[1], pivot: [0, 0.02, -0.58] }, { anchor: A[0], pivot: [0, 0.02, 0.58] }] } }); }

// stepping stones and the stone bench in the side garden: heavy, but they move
STEPPING.forEach(([x, z, a, b, ry], i) => F('step' + i, 'Stepping stone', [x, GY + 0.005, z], ry, g => g.ell(0, 0.03, 0, a, 0.045, b, [0.42, 0.4, 0.36], M.STONE, 12, { lumpy: 0.1 }), { solid: true, phys: { mass: 14, shapes: [SB(0, 0.03, 0, a * 1.6, 0.06, b * 1.6)] } }));
F('o_bench', 'Stone bench', [-12.6, GY, 6.8], 0, g => { g.box(0, 0.4, 0, 1.2, 0.06, 0.4, [0.44, 0.4, 0.35], M.STONE, { r: 0.02 }); for (const x of [-0.5, 0.5]) g.box(x, 0.19, 0, 0.14, 0.38, 0.3, [0.4, 0.37, 0.33], M.STONE, { r: 0.015 }); },
  { solid: true, phys: { mass: 85, furn: true, shapes: [SB(0, 0.4, 0, 1.2, 0.06, 0.4), SB(-0.5, 0.19, 0, 0.14, 0.38, 0.3), SB(0.5, 0.19, 0, 0.14, 0.38, 0.3)] } });
// bouncy balls to play with: courtyard, front yard, and Teo's ball by the dog bed
for (const [nm, p, r, col] of [['ball0', [1.6, -0.15, 1.8], 0.11, [0.85, 0.2, 0.12]], ['ball1', [-3.5, GY, 13.0], 0.11, [0.92, 0.9, 0.85]], ['ball2', [ROFF[0] - 1.0, FL[1], ROFF[2] + 1.0], 0.035, [0.2, 0.55, 0.25]]])
  F(nm, 'Ball', p, 0, g => { g.ell(0, r, 0, r, r, r, col, M.LEATHER, 18, { exact: true }); g.ell(0, r, 0, r * 1.002, r * 0.12, r * 1.002, col.map(c => c * 0.6), M.LEATHER, 18, { exact: true }); }, { small: true, phys: { mass: r > 0.05 ? 0.4 : 0.06, bouncy: true, shapes: [{ t: 'sph', c: [0, r, 0], r, hh: r }] } });
F('o_tyre', 'Old tyre', [-14.6, GY, 11.6], 0, g => g.surface(24, 10, (u, v) => { const a = u * TAU, b = v * TAU; return [Math.cos(a) * (0.28 + 0.09 * Math.cos(b)), 0.09 + 0.09 * Math.sin(b), Math.sin(a) * (0.28 + 0.09 * Math.cos(b))]; }, [0.12, 0.11, 0.1], M.LEATHER, { exact: true }),
  { solid: true, phys: { mass: 7, bouncy: true, shapes: [SC(0, 0, 0, 0.37, 0.18)] } });
// garden tools and pots
F('o_barrow', 'Wheelbarrow', [-1.6, GY, -14.2], 0.5, g => {
  g.box(0, 0.48, 0, 0.62, 0.05, 0.8, [0.45, 0.47, 0.44], M.METAL, { r: 0.02 });
  for (const s of [-1, 1]) { g.box(s * 0.31, 0.6, 0, 0.03, 0.26, 0.8, [0.45, 0.47, 0.44], M.METAL); g.box(s * 0.25, 0.42, 0.25, 0.04, 0.04, 1.3, C.woodL, M.WOOD, { g: 2 }); g.box(s * 0.25, 0.2, 0.25, 0.04, 0.4, 0.04, C.woodL, M.WOOD); }
  g.box(0, 0.6, -0.4, 0.62, 0.26, 0.03, [0.45, 0.47, 0.44], M.METAL);
  g.cyl(-0.05, 0.17, -0.45, 0.17, 0.1, 14, [0.2, 0.18, 0.16], M.LEATHER, { rz: -PI / 2 });
}, { solid: true, phys: { mass: 18, shapes: [SB(0, 0.56, 0, 0.64, 0.22, 0.8), SB(0, 0.2, 0.25, 0.5, 0.4, 0.1), SB(0, 0.17, -0.45, 0.1, 0.34, 0.3)] } });
F('o_can', 'Watering can', [2.9, GY, -14.3], 1.1, g => {
  g.cyl(0, 0, 0, 0.11, 0.24, 14, [0.5, 0.52, 0.5], M.METAL); g.cyl(0.1, 0.06, 0, 0.018, 0.32, 8, [0.5, 0.52, 0.5], M.METAL, { rz: -0.9, r2: 0.012 });
  g.ell(0.32, 0.27, 0, 0.03, 0.03, 0.03, [0.45, 0.46, 0.44], M.METAL, 8); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; g.ell(-0.02 + Math.cos(a) * 0.09, 0.24 + Math.sin(a) * 0.1, 0, 0.012, 0.012, 0.012, [0.45, 0.46, 0.44], M.METAL, 6); }
}, { small: true, phys: { mass: 1.6, shapes: [SC(0, 0, 0, 0.11, 0.24)] } });
F('o_vbasket', 'Vegetable basket', [3.1, GY, -12.5], 0.4, g => { basketG(g, 0.2, 0.18, null); for (let k = 0; k < 6; k++) g.ell(rr(-0.08, 0.08), 0.16, rr(-0.08, 0.08), 0.035, 0.035, 0.035, k % 2 ? [0.8, 0.12, 0.05] : [0.25, 0.08, 0.22], M.SHEET, 8); },
  { small: true, phys: { mass: 1.5, shapes: [SC(0, 0, 0, 0.2, 0.18)] } });
for (const [i, x, z] of [[0, 15.9, 3.1], [1, 16.3, 2.6]]) F('o_pot' + i, 'Water pot', [x, GY, z], i, g => { g.ell(0, 0.24, 0, 0.22, 0.22, 0.22, C.clay, M.CLAY, 14); g.cyl(0, 0.42, 0, 0.09, 0.08, 12, C.clay, M.CLAY, { r2: 0.11 }); },
  { solid: true, phys: { mass: 6, shapes: [SC(0, 0, 0, 0.21, 0.5)] } });
F('o_milkcan', 'Milk can', [18.2, GY + 0.1, -12.6], 0, g => { g.cyl(0, 0, 0, 0.14, 0.4, 14, [0.62, 0.62, 0.6], M.METAL, { r2: 0.11 }); g.cyl(0, 0.4, 0, 0.08, 0.1, 12, [0.62, 0.62, 0.6], M.METAL); g.cyl(0, 0.5, 0, 0.09, 0.03, 12, [0.5, 0.5, 0.48], M.METAL); },
  { small: true, phys: { mass: 3.5, shapes: [SC(0, 0, 0, 0.14, 0.53)] } });
F('o_stool', 'Milking stool', [17.4, GY + 0.1, -12.1], 0.3, g => stoolG(g, 0.15, 0.3), { small: true, phys: { mass: 1.4, shapes: [SC(0, 0, 0, 0.15, 0.3)] } });
F('o_broom', 'Coconut broom', [-2.75, GY, -11.95], 0, g => { g.cyl(0, 0.25, 0, 0.035, 0.75, 6, [0.55, 0.42, 0.2], M.STRAW, { r2: 0.015 }); g.cyl(0, 0, 0, 0.08, 0.3, 10, [0.5, 0.4, 0.2], M.STRAW, { r2: 0.035 }); },
  { small: true, phys: { mass: 0.6, shapes: [SC(0, 0, 0, 0.07, 1.0)] }, rz: 0.12 });
