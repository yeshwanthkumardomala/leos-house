// ---------- first floor and attic furniture ----------
const Y1 = FL[1], Y2 = FL[2];
function wickerChairG(g) {
  g.cyl(0, 0.38, 0, 0.32, 0.06, 18, C.wick, M.WICKER, { exact: true });
  g.cyl(0, 0, 0, 0.26, 0.38, 18, C.wick, M.WICKER, { r2: 0.3, caps: false, exact: true });
  g.surface(18, 6, (u, v) => { const a = PI * 0.1 + u * PI * 0.8 + PI, r = 0.33 - v * 0.02; return [Math.cos(a) * r, 0.42 + v * 0.55, Math.sin(a) * r * 0.9]; }, C.wick, M.WICKER, { exact: true, uv: (u, v) => [u * 3, v * 2] });
  g.cyl(0, 0.44, 0.02, 0.27, 0.07, 16, CREAM, M.CUSHION, { exact: true });
  g.push(0, 0.66, -0.2, 0, -0.25, 0); g.ell(0, 0, 0, 0.2, 0.17, 0.06, [0.62, 0.3, 0.2], M.CUSHION, 12); g.pop();
}
const wickerSh = () => [SC(0, 0, 0, 0.3, 0.44), SB(0, 0.7, -0.24, 0.6, 0.55, 0.1)];
function lowTableG(g, W, D, H) { g.box(0, H - 0.03, 0, W, 0.06, D, WD.R, M.WOOD, { r: 0.015 }); legsBox(g, W, D, H - 0.06, 0.08, WD.D, 0.03); }
function linenStack(g, n, col) { srand(n * 7); for (let i = 0; i < n; i++) g.box(rr(-0.01, 0.01), 0.03 + i * 0.06, 0, 0.36, 0.055, 0.28, col.map(c => c * (0.9 + rnd() * 0.2)), M.WOOL, { r: 0.02 }); }

// ---- Guest room (6 × 4 m): twin beds with red throws ----
{
  const Z = -HS + 0.15;
  for (const [k, x] of [[0, -1.7], [1, 1.7]]) F('g_bed' + k, 'Bed', [x, Y1, Z + 0.99], NW, g => bedG(g, 0.95, 1.95, WD.R, CREAM, RED, GREEN, false), { solid: true, phys: { mass: 45, furn: true, shapes: bedSh(0.95, 1.95) }, surfaces: [{ x0: -0.47, x1: 0.47, z0: -0.8, z1: 0.9, y: 0.64 }] });
  F('g_night', 'Bedside table', [0, Y1, Z + 0.25], NW, g => cabinetG(g, 0.5, 0.4, 0.6, WD.M, 1, 1), { solid: true, phys: { mass: 10, furn: true, shapes: [SB(0, 0.3, 0, 0.52, 0.62, 0.42)] }, surfaces: [{ x0: -0.25, x1: 0.25, z0: -0.2, z1: 0.2, y: 0.62 }] });
  F('g_lamp', 'Lantern', [-0.1, Y1 + 0.62, Z + 0.25], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.45, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  F('g_flowers', 'Flower vase', [0.13, Y1 + 0.62, Z + 0.25], 0, g => potG(g, 0.06, 0.2, [0.85, 0.8, 0.7], M.CLAY, 0.45), { small: true, phys: { mass: 0.5, shapes: [SC(0, 0, 0, 0.06, 0.2)] } });
  F('g_ward', 'Wardrobe', [-2.92 + 0.29, Y1, -6.0], WW, g => { cabinetG(g, 1.1, 0.56, 1.95, WD.M, 2, 0); g.box(0, 1.99, 0.01, 1.18, 0.08, 0.62, WD.D, M.WOOD, { r: 0.015 }); },
    { solid: true, phys: { mass: 60, furn: true, shapes: [SB(0, 1.0, 0, 1.18, 2.02, 0.6)] }, surfaces: [{ x0: -0.55, x1: 0.55, z0: -0.28, z1: 0.28, y: 2.03 }] });
  F('g_basket', 'Basket', at([-2.63, Y1, -6.0], WW, 0.2, 2.03, 0), 0, g => basketG(g, 0.18, 0.2), { small: true, phys: { mass: 0.6, shapes: [SC(0, 0, 0, 0.18, 0.21)] } });
  F('g_chest', 'Chest', [-1.7, Y1, -6.45], NW, g => { g.box(0, 0.22, 0, 0.9, 0.4, 0.45, WD.R, M.PLANK, { g: 0, r: 0.012 }); g.box(0, 0.44, 0, 0.93, 0.05, 0.48, WD.M, M.WOOD, { g: 0, r: 0.015 }); for (const x of [-0.3, 0.3]) g.box(x, 0.23, 0, 0.04, 0.46, 0.49, C.metal, M.METAL); },
    { solid: true, phys: { mass: 20, furn: true }, surfaces: [{ x0: -0.45, x1: 0.45, z0: -0.22, z1: 0.22, y: 0.47 }] });
  F('g_desk', 'Desk', [2.92 - 0.28, Y1, -6.2], EW, g => tableG(g, 1.0, 0.55, 0.75, WD.L, WD.M), { solid: true, phys: { mass: 18, furn: true, shapes: tableSh(1.0, 0.55, 0.75) }, surfaces: [{ x0: -0.5, x1: 0.5, z0: -0.27, z1: 0.27, y: 0.75 }] });
  F('g_chair', 'Chair', [2.92 - 0.85, Y1, -6.2], -PI / 2, g => chairG(g, WD.M, GREEN), { phys: { mass: 6, shapes: chairSh() } });
  F('g_books', 'Books', [2.6, Y1 + 0.75, -6.4], 0.3, g => { flatBook(g, 0, 0, 0, 0.2, 0.26, 0.04, BOOKC[2]); flatBook(g, 0, 0.04, 0, 0.18, 0.24, 0.035, BOOKC[6], 0.15); }, { small: true, phys: { mass: 1 } });
  F('g_rug', 'Rug', [0, Y1, -7.0], 0, g => rugFlat(g, 1.1, 1.8), { flat: true, phys: { mass: 2.5, shapes: [SB(0, 0.005, 0, 1.1, 0.01, 1.8)] } });
  F('g_plant', 'Potted plant', [2.5, Y1, -8.45], 0, g => potPlant(g, 0.18, 0.4, 931, false), { small: true, phys: { mass: 6, shapes: [SC(0, 0, 0, 0.18, 0.4)] } });
  for (const [k, x] of [[0, -1.7], [1, 1.7]]) hangPic('g_pic' + k, 'Painting', [x, Y1 + 1.85, -GR - 0.1], SW_, 0.5, 0.38, k ? M.PHOTO : M.SKETCH);
}

// ---- Upstairs bathroom (3 × 4 m) with a copper tub ----
{
  F('ub_tub', 'Copper bathtub', [3.55, Y1, -7.9], WW, g => {
    g.surface(28, 8, (u, v) => { const a = u * TAU, w = 0.75 - v * 0.08, d = 0.36 - v * 0.04; return [Math.cos(a) * w, 0.12 + (1 - v) * 0.45, Math.sin(a) * d]; }, COPPER, M.METAL, { exact: true });
    g.surface(28, 3, (u, v) => { const a = u * TAU; return [Math.cos(a) * (0.75 - v * 0.08), 0.57 - v * 0.02, Math.sin(a) * (0.36 - v * 0.04)]; }, [0.7, 0.42, 0.22], M.METAL, { exact: true });
    g.surface(28, 4, (u, v) => { const a = u * TAU; return [Math.cos(a) * 0.67 * (1 - v), 0.14, Math.sin(a) * 0.32 * (1 - v)]; }, [0.5, 0.3, 0.16], M.METAL, { exact: true, flip: true });
    for (const [x, z] of [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]]) g.ell(x, 0.06, z, 0.05, 0.07, 0.05, BRASS, M.METAL, 8);
  }, { solid: true, phys: { mass: 60, furn: true, shapes: [SB(0, 0.13, 0, 1.4, 0.06, 0.62), SB(0, 0.36, -0.33, 1.5, 0.45, 0.06), SB(0, 0.36, 0.33, 1.5, 0.45, 0.06), SB(-0.73, 0.36, 0, 0.06, 0.45, 0.62), SB(0.73, 0.36, 0, 0.06, 0.45, 0.62)] } });
  F('ub_vanity', 'Vanity', [5.92 - 0.26, Y1, -7.6], EW, g => { cabinetG(g, 0.8, 0.48, 0.8, WD.R, 2, 0); g.cyl(0, 0.83, 0.02, 0.18, 0.13, 20, [0.85, 0.83, 0.78], M.SHEET, { r2: 0.15, caps: false, exact: true }); g.cyl(0, 0.82, -0.19, 0.015, 0.24, 8, BRASS, M.METAL); g.box(0, 1.6, -0.22, 0.55, 0.7, 0.04, WD.R, M.WOOD, { r: 0.02 }); g.box(0, 1.6, -0.195, 0.45, 0.6, 0.01, [0.55, 0.62, 0.66], M.METAL); },
    { solid: true, phys: { mass: 35, furn: true, shapes: [SB(0, 0.4, 0, 0.84, 0.82, 0.5), SB(0, 1.6, -0.22, 0.55, 0.7, 0.05)] } });
  F('ub_ladder', 'Towel ladder', [5.72, Y1, -6.4], EW, g => { for (const s of [-1, 1]) g.box(s * 0.22, 0.85, 0, 0.045, 1.7, 0.04, WD.L, M.WOOD, { g: 1, rx: 0.12 }); for (let i = 0; i < 5; i++) g.box(0, 0.35 + i * 0.3, 0.1 - i * 0.035, 0.44, 0.03, 0.03, WD.L, M.WOOD); g.box(0, 1.25, 0.0, 0.4, 0.45, 0.03, [0.85, 0.82, 0.72], M.WOOL, { r: 0.01 }); }, { phys: { mass: 4, shapes: [SB(0, 0.85, 0, 0.5, 1.7, 0.2)] } });
  F('ub_stool', 'Stool', [4.5, Y1, -6.6], 0, g => stoolG(g, 0.15, 0.42), { phys: { mass: 2.5, shapes: [SC(0, 0.38, 0, 0.15, 0.045), SC(0, 0, 0, 0.1, 0.38)] } });
  F('ub_bucket', 'Brass bucket', [4.6, Y1, -8.4], 0, g => { g.cyl(0, 0, 0, 0.15, 0.3, 16, BRASS, M.METAL, { r2: 0.18, caps: false, exact: true }); g.cyl(0, 0, 0, 0.15, 0.01, 16, BRASS, M.METAL, { exact: true }); }, { small: true, phys: { mass: 2, shapes: [SC(0, 0, 0, 0.17, 0.3)] } });
  F('ub_plant', 'Plant', [5.55, Y1, -8.45], 0, g => potPlant(g, 0.15, 0.34, 932, false), { small: true, phys: { mass: 5, shapes: [SC(0, 0, 0, 0.15, 0.34)] } });
}

// ---- Linen room (3 × 4 m) ----
{
  const shY = [0.08, 0.5, 0.95, 1.4, 1.85];
  F('ln_shelf', 'Linen shelves', [6.08 + 0.2, Y1, -7.5], WW, g => shelfG(g, 1.4, 0.4, 2.2, shY, WD.L), { solid: true, phys: { mass: 40, furn: true, shapes: shelfSh(1.4, 0.4, 2.2, shY) }, surfaces: shY.slice(1).map(y => ({ x0: -0.65, x1: 0.65, z0: -0.18, z1: 0.18, y: y + 0.025 })) });
  const LC = [[0.86, 0.82, 0.72], [0.62, 0.22, 0.16], [0.32, 0.42, 0.3], [0.75, 0.62, 0.4], [0.3, 0.38, 0.5]];
  let n = 0;
  for (const row of [1, 2, 3]) for (const x of [-0.4, 0.05, 0.45]) { const col = LC[n % LC.length], cnt = 3 + (n % 3);
    F('ln_stack' + n, 'Folded linen', at([6.28, Y1, -7.5], WW, x, shY[row] + 0.025, 0), WW, g => linenStack(g, cnt, col), { small: true, phys: { mass: 1.5 } }); n++; }
  F('ln_trunk', 'Trunk', [8.4, Y1, -5.7], EW, g => { g.box(0, 0.25, 0, 0.9, 0.5, 0.5, [0.42, 0.24, 0.12], M.LEATHER, { r: 0.02 }); for (const x of [-0.3, 0.3]) g.box(x, 0.26, 0, 0.05, 0.53, 0.53, C.metal, M.METAL); }, { solid: true, phys: { mass: 20, furn: true }, surfaces: [{ x0: -0.45, x1: 0.45, z0: -0.25, z1: 0.25, y: 0.52 }] });
  F('ln_basket', 'Laundry basket', [8.3, Y1, -8.3], 0, g => basketG(g, 0.25, 0.4), { small: true, phys: { mass: 1.5, shapes: [SC(0, 0, 0, 0.25, 0.41)] } });
}

// ---- Sitting nook (west wing, open to the gallery) ----
{
  const X = -HS + 0.15;
  F('n_seat', 'Window seat', [X + 0.28, Y1, 1.2], WW, g => bench(g, 1.6, [[-0.45, [0.62, 0.22, 0.16]], [0.45, OCHRE]]), { solid: true, phys: { mass: 22, furn: true, shapes: BENCH_SH(1.6) }, surfaces: [{ x0: -0.8, x1: 0.8, z0: -0.2, z1: 0.2, y: 0.5 }] });
  F('n_table', 'Low table', [-7.0, Y1, 3.0], 0, g => lowTableG(g, 0.9, 0.6, 0.38), { solid: true, phys: { mass: 12, furn: true, shapes: tableSh(0.9, 0.6, 0.38) }, surfaces: [{ x0: -0.45, x1: 0.45, z0: -0.3, z1: 0.3, y: 0.38 }] });
  [[-7.0, 2.3, RED], [-7.0, 3.7, OCHRE], [-7.85, 3.0, GREEN], [-6.15, 3.0, [0.3, 0.38, 0.5]]].forEach(([x, z, c], i) => F('n_cush' + i, 'Floor cushion', [x, Y1, z], i * 0.7, g => cushionG(g, 0.55, 0.16, 0.55, c), { small: true, phys: { mass: 1.2, soft: true, squash: 0.3, shapes: [SB(0, 0.08, 0, 0.5, 0.16, 0.5, 'soft')] } }));
  F('n_tea', 'Tea set', [-7.0, Y1 + 0.38, 3.0], 0, g => { g.ell(0, 0.08, 0, 0.08, 0.075, 0.08, BRASS, M.METAL, 12); g.cyl(0.08, 0.06, 0, 0.012, 0.1, 6, BRASS, M.METAL, { rz: -0.9 }); g.cyl(0.18, 0, 0.1, 0.035, 0.06, 10, [0.85, 0.82, 0.75], M.SHEET, { exact: true }); }, { small: true, phys: { mass: 1 } });
  F('n_rug', 'Rug', [-7.0, Y1, 3.0], 0, g => rugFlat(g, 1.9, 2.3), { flat: true, phys: { mass: 4, shapes: [SB(0, 0.005, 0, 1.9, 0.01, 2.3)] } });
  const bY = [0.08, 0.5, 0.92, 1.34, 1.76];
  F('n_shelf', 'Bookshelf', [X + 0.17, Y1, 4.15], WW, g => shelfG(g, 1.0, 0.34, 2.1, bY, WD.M), { solid: true, phys: { mass: 45, furn: true, shapes: shelfSh(1.0, 0.34, 2.1, bY) }, surfaces: bY.slice(1).map(y => ({ x0: -0.47, x1: 0.47, z0: -0.16, z1: 0.16, y: y + 0.025 })) });
  srand(71); let bn = 0;
  for (const row of [1, 2, 3]) { let x = -0.43; while (x < 0.42) { const w = rr(0.03, 0.055), h = rr(0.2, 0.3), d = rr(0.16, 0.22), col = BOOKC[Math.floor(rnd() * BOOKC.length)];
    F('n_book' + bn++, 'Book', at([X + 0.17, Y1, 4.15], WW, x + w / 2, bY[row] + 0.025, 0.02), WW, g => standBook(g, w, h, d, col), { small: true, phys: { mass: 0.4 } }); x += w + 0.008; } }
  F('n_arm', 'Armchair', [-5.9, Y1, 1.0], -PI / 2 - 0.3, g => sofaG(g, 0.85, 0.85, [0.3, 0.42, 0.3]), { solid: true, phys: { mass: 18, furn: true, shapes: sofaSh(0.85, 0.85) } });
  F('n_lamp', 'Lantern', [-7.25, Y1 + 0.38, 2.9], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.5, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  F('n_plant', 'Potted plant', [-8.4, Y1, -0.3], 0, g => potPlant(g, 0.2, 0.44, 933, true), { small: true, phys: { mass: 8, shapes: [SC(0, 0, 0, 0.2, 0.44)] } });
}

// ---- Forest balcony (east, open to the hills) ----
{
  for (const [k, z] of [[0, -1.0], [1, 1.0]]) F('fb_chair' + k, 'Wicker chair', [7.7, Y1, z], PI / 2 + (k ? -0.35 : 0.35), g => wickerChairG(g), { phys: { mass: 6, shapes: wickerSh() } });
  F('fb_table', 'Side table', [8.2, Y1, 0], 0, g => { g.cyl(0, 0.5, 0, 0.3, 0.04, 20, WD.R, M.WOOD); g.cyl(0, 0, 0, 0.05, 0.5, 8, WD.D, M.WOOD); g.cyl(0, 0, 0, 0.22, 0.03, 14, WD.D, M.WOOD); },
    { solid: true, phys: { mass: 6, shapes: [SC(0, 0.5, 0, 0.3, 0.04), SC(0, 0, 0, 0.08, 0.5)] }, surfaces: [{ x0: -0.25, x1: 0.25, z0: -0.25, z1: 0.25, y: 0.54 }] });
  F('fb_cups', 'Cups', [8.2, Y1 + 0.54, 0.05], 0, g => { for (let i = 0; i < 2; i++) g.cyl(-0.06 + i * 0.12, 0, 0, 0.035, 0.07, 10, [0.85, 0.82, 0.75], M.SHEET, { r2: 0.042, exact: true }); }, { small: true, phys: { mass: 0.3 } });
  [[8.5, -4.4], [8.5, 4.4], [6.2, -4.5], [5.6, 4.5]].forEach(([x, z], i) => F('fb_pot' + i, 'Potted plant', [x, Y1, z], i, g => potPlant(g, 0.22, 0.48, 940 + i, true), { small: true, phys: { mass: 10, shapes: [SC(0, 0, 0, 0.22, 0.48)] } }));
  F('fb_rug', 'Rug', [7.3, Y1, 0], WW, g => rugFlat(g, 1.6, 2.6), { flat: true, phys: { mass: 3, shapes: [SB(0, 0.005, 0, 1.6, 0.01, 2.6)] } });
}

// ---- Gallery: runner rugs, console with lantern, reading corner ----
{
  F('gl_run1', 'Runner rug', [-0.6, Y1, -4.0], WW, g => rugFlat(g, 0.85, 3.4), { flat: true, phys: { mass: 3, shapes: [SB(0, 0.005, 0, 0.85, 0.01, 3.4)] } });
  F('gl_run2', 'Runner rug', [-4.0, Y1, 0.4], 0, g => rugFlat(g, 0.85, 3.0), { flat: true, phys: { mass: 3, shapes: [SB(0, 0.005, 0, 0.85, 0.01, 3.0)] } });
  F('gl_console', 'Console', [-5.5, Y1, HS - 0.15 - 0.22], SW_, g => cabinetG(g, 1.2, 0.42, 0.85, WD.R, 2, 1), { solid: true, phys: { mass: 30, furn: true, shapes: [SB(0, 0.43, 0, 1.24, 0.87, 0.45)] }, surfaces: [{ x0: -0.6, x1: 0.6, z0: -0.21, z1: 0.21, y: 0.87 }] });
  F('gl_lamp', 'Lantern', [-5.85, Y1 + 0.87, HS - 0.37], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.55, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  F('gl_vase', 'Brass vase', [-5.2, Y1 + 0.87, HS - 0.37], 0, g => potG(g, 0.12, 0.34, BRASS, M.METAL, 0.45), { small: true, phys: { mass: 1.5, shapes: [SC(0, 0, 0, 0.12, 0.34)] } });
  F('gl_books', 'Books', [-5.5, Y1 + 0.87, HS - 0.37], 0.2, g => { flatBook(g, 0, 0, 0, 0.2, 0.26, 0.04, BOOKC[0]); flatBook(g, 0.01, 0.04, 0, 0.18, 0.24, 0.035, BOOKC[4], 0.1); }, { small: true, phys: { mass: 1 } });
  F('gl_chair', 'Rocking chair', [6.4, Y1, 7.4], -2.4, g => { chairG(g, WD.R, [0.62, 0.3, 0.2]); for (const s of [-1, 1]) g.surface(10, 1, (u, v) => [s * 0.2 + (v - 0.5) * 0.04, 0.03 + 0.1 * Math.pow(2 * u - 1, 2), (u - 0.5) * 0.8], WD.R, M.WOOD, { exact: true }); },
    { phys: { mass: 7, shapes: [...chairSh(), SB(0, 0.05, 0, 0.44, 0.06, 0.8)] } });
  hangPic('gl_pic1', 'Painting', [-2.0, Y1 + 1.7, HS - 0.17], SW_, 0.7, 0.5, M.SKETCH);
  hangPic('gl_pic2', 'Painting', [5.0, Y1 + 1.7, HS - 0.17], SW_, 0.5, 0.4, M.PHOTO);
}

// ---- Attic loft: Leo's explorer den (west) and storage (east) ----
{
  const Z = -6.9;
  F('a_rug', 'Big rug', [-4.6, Y2, Z], WW, g => rugFlat(g, 1.9, 3.0), { flat: true, phys: { mass: 5, shapes: [SB(0, 0.005, 0, 1.9, 0.01, 3.0)] } });
  F('a_table', 'Trunk table', [-4.6, Y2, Z], NW, g => { g.box(0, 0.2, 0, 0.8, 0.38, 0.5, WD.R, M.PLANK, { g: 0, r: 0.012 }); g.box(0, 0.4, 0, 0.83, 0.05, 0.53, WD.M, M.WOOD, { r: 0.015 }); for (const x of [-0.27, 0.27]) g.box(x, 0.21, 0, 0.04, 0.42, 0.54, C.metal, M.METAL); },
    { solid: true, phys: { mass: 18, furn: true }, surfaces: [{ x0: -0.4, x1: 0.4, z0: -0.25, z1: 0.25, y: 0.43 }] });
  F('a_map', 'Treasure map', [-4.7, Y2 + 0.43, Z], 0.3, g => { g.box(0, 0.002, 0, 0.5, 0.004, 0.36, [1, 1, 1], M.MAP, { sharp: true }); g.cyl(0.25, 0.015, 0, 0.015, 0.38, 8, [0.85, 0.78, 0.6], M.PAGE, { rx: PI / 2, exact: true }); }, { small: true, phys: { mass: 0.1 } });
  F('a_lamp', 'Lantern', [-4.35, Y2 + 0.43, Z + 0.1], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.7, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  F('a_compass', 'Compass', [-4.9, Y2 + 0.43, Z + 0.12], 0, g => { g.cyl(0, 0, 0, 0.05, 0.02, 14, BRASS, M.METAL, { exact: true }); g.cyl(0, 0.02, 0, 0.042, 0.003, 14, CREAM, M.SHEET, { exact: true }); }, { small: true, phys: { mass: 0.2 } });
  [[-5.6, Z - 0.5, RED], [-5.6, Z + 0.5, OCHRE], [-3.6, Z - 0.5, [0.3, 0.38, 0.5]], [-3.6, Z + 0.5, GREEN], [-4.6, Z + 0.75, [0.75, 0.55, 0.35]]].forEach(([x, z, c], i) =>
    F('a_cush' + i, 'Floor cushion', [x, Y2, z], i * 0.5, g => cushionG(g, 0.6, 0.18, 0.6, c), { small: true, phys: { mass: 1.2, soft: true, squash: 0.3, shapes: [SB(0, 0.09, 0, 0.55, 0.18, 0.55, 'soft')] } }));
  F('a_scope', 'Telescope', [-1.6, Y2, -6.2], -0.6, g => {
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.cyl(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18, 0.015, 1.15, 6, WD.D, M.WOOD, { rz: -Math.cos(a) * 0.17, rx: Math.sin(a) * 0.17 }); }
    g.push(0, 1.15, 0, 0, 0, 0.45); g.cyl(0, -0.5, 0, 0.055, 1.0, 14, BRASS, M.METAL, { rz: PI / 2 + 0, exact: true }); g.pop();
    g.cyl(0, 1.1, 0, 0.05, 0.08, 10, C.metal, M.METAL);
  }, { phys: { mass: 4, shapes: [SC(0, 0, 0, 0.2, 1.1), SB(0, 1.2, 0, 1.0, 0.15, 0.15)] } });
  F('a_bench', 'Workbench', [1.4, Y2, -6.6], NW, g => { tableG(g, 1.6, 0.7, 0.82, WD.L, WD.M); g.box(0, 0.25, 0, 1.4, 0.03, 0.55, WD.M, M.WOOD); },
    { solid: true, phys: { mass: 30, furn: true, shapes: tableSh(1.6, 0.7, 0.82) }, surfaces: [{ x0: -0.8, x1: 0.8, z0: -0.35, z1: 0.35, y: 0.82 }] });
  for (let i = 0; i < 2; i++) F('a_stool' + i, 'Stool', [0.9 + i * 1.0, Y2, -5.95], 0, g => stoolG(g, 0.16, 0.6), { phys: { mass: 2.5, shapes: [SC(0, 0.56, 0, 0.16, 0.045), SC(0, 0, 0, 0.12, 0.56)] } });
  F('a_robot', 'Toy robot', [1.0, Y2 + 0.82, -6.7], 0.4, g => { g.box(0, 0.1, 0, 0.12, 0.12, 0.08, STEEL, M.METAL, { r: 0.01 }); g.box(0, 0.2, 0, 0.09, 0.08, 0.07, STEEL, M.METAL, { r: 0.01 }); for (const s of [-1, 1]) { g.box(s * 0.08, 0.11, 0, 0.03, 0.09, 0.03, STEEL, M.METAL); g.box(s * 0.035, 0.02, 0, 0.035, 0.04, 0.05, STEEL, M.METAL); } g.ell(0.02, 0.21, 0.036, 0.012, 0.012, 0.005, [1, 0.6, 0.2], M.FLAME, 6); }, { small: true, phys: { mass: 0.4 } });
  F('a_tools', 'Tool box', [1.8, Y2 + 0.82, -6.6], -0.2, g => { g.box(0, 0.07, 0, 0.36, 0.14, 0.18, RED, M.METAL, { r: 0.01 }); g.box(0, 0.17, 0, 0.2, 0.02, 0.02, C.metal, M.METAL); }, { small: true, phys: { mass: 2 } });
  F('a_guitar', 'Guitar', [-7.3, Y2, -6.0], WW - 0.2, g => { g.push(0, 0.05, 0, 0, 0.32, 0);
    g.ell(0, 0.22, 0, 0.17, 0.2, 0.05, [0.72, 0.45, 0.2], M.WOOD, 16); g.ell(0, 0.48, 0, 0.13, 0.15, 0.05, [0.72, 0.45, 0.2], M.WOOD, 14); g.cyl(0, 0.38, 0.05, 0.045, 0.005, 14, [0.12, 0.08, 0.06], M.DARK, { rx: PI / 2 });
    g.box(0, 0.88, 0.02, 0.05, 0.6, 0.03, WD.D, M.WOOD); g.box(0, 1.22, 0.02, 0.07, 0.12, 0.03, WD.D, M.WOOD); g.pop();
    g.box(0, 0.03, 0.05, 0.5, 0.05, 0.45, WD.D, M.WOOD, { r: 0.01 }); g.box(0, 0.35, 0.28, 0.04, 0.6, 0.04, WD.D, M.WOOD, { rx: 0.3 }); },
    { phys: { mass: 3.5, shapes: [SB(0, 0.03, 0.05, 0.55, 0.06, 0.5), SB(0, 0.45, 0.1, 0.36, 0.8, 0.3)] } });
  F('a_trunk1', 'Old trunk', [-7.55, Y2, -7.3], WW, g => { g.box(0, 0.26, 0, 0.95, 0.52, 0.55, [0.42, 0.24, 0.12], M.LEATHER, { r: 0.02 }); for (const x of [-0.3, 0.3]) g.box(x, 0.27, 0, 0.05, 0.55, 0.58, C.metal, M.METAL); g.box(0, 0.4, 0.285, 0.08, 0.09, 0.02, C.brass, M.METAL); },
    { solid: true, phys: { mass: 22, furn: true }, surfaces: [{ x0: -0.47, x1: 0.47, z0: -0.27, z1: 0.27, y: 0.54 }] });
  F('a_globe', 'Globe', [-7.55, Y2 + 0.54, -7.25], 0, g => { g.cyl(0, 0, 0, 0.07, 0.02, 12, WD.D, M.WOOD); g.cyl(0, 0.02, 0, 0.012, 0.08, 6, BRASS, M.METAL); g.ell(0, 0.2, 0, 0.12, 0.12, 0.12, [0.35, 0.45, 0.4], M.MAP, 16); }, { small: true, phys: { mass: 1.2, shapes: [SB(0, 0.16, 0, 0.24, 0.32, 0.24)] } });
  F('a_mattress', 'Nap mattress', [-2.2, Y2, -7.25], NW, g => { g.box(0, 0.09, 0, 1.9, 0.18, 0.95, CREAM, M.SHEET, { r: 0.05 }); g.box(0.3, 0.2, 0, 1.2, 0.05, 1.0, [0.55, 0.2, 0.14], M.PLAID, { r: 0.02 }); g.push(-0.75, 0.25, 0); g.ell(0, 0, 0, 0.18, 0.07, 0.34, [0.92, 0.88, 0.8], M.SHEET, 12); g.pop(); },
    { solid: true, phys: { mass: 15, furn: true, soft: true, shapes: [SB(0, 0.1, 0, 1.9, 0.2, 0.95, 'soft')] }, surfaces: [{ x0: -0.95, x1: 0.95, z0: -0.47, z1: 0.47, y: 0.22 }] });
  // bunting strung under the ridge
  F('a_bunting', 'Bunting', [-4.0, RIDGE.y - 0.55, -7.0], 0, g => { const cols = [RED, OCHRE, GREEN, [0.3, 0.38, 0.55], CREAM]; g.cyl(-3.0, 0.0, 0, 0.004, 6.0, 4, [0.8, 0.7, 0.5], M.STRAW, { rz: -PI / 2 });
    for (let i = 0; i < 18; i++) { const x = -2.85 + i * 0.33, y = -0.12 * Math.sin(i / 17 * PI); g.tri([x - 0.1, y, 0], [x + 0.1, y, 0], [x, y - 0.2, 0], cols[i % 5], M.FELT); } },
    { static: true, phys: { mass: 0, shapes: [SB(0, -0.1, 0, 6.0, 0.25, 0.02)] } });
  [[-4.5, -6.9], [3.5, -6.9]].forEach(([x, z], i) => F('a_hang' + i, 'Hanging lantern', [x, RIDGE.y - 0.15 - 0.7 - 0.33, z], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.9, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] }, hangOpt: { chain: true, anchor: [x, RIDGE.y - 0.15, z], pivot: [0, 0.33, 0], len: 0.7 } }));
  // storage half
  [[3.6, -6.3, 0.7, 0.5, 0.55], [4.5, -6.4, 0.6, 0.45, 0.5], [6.2, -6.8, 0.8, 0.55, 0.6], [6.2, -6.8, 0.6, 0.4, 0.45, 0.55], [7.2, -6.3, 0.6, 0.5, 0.55]].forEach(([x, z, w, h, d, y0], i) =>
    F('a_crate' + i, 'Crate', [x, Y2 + (y0 || 0), z], rr(-0.2, 0.2), g => { g.box(0, h / 2, 0, w, h, d, [0.55, 0.38, 0.22], M.PLANK, { g: 0, r: 0.01 }); for (const s of [-1, 1]) g.box(s * (w / 2 - 0.04), h / 2, d / 2 + 0.006, 0.06, h, 0.012, WD.D, M.WOOD, { g: 1 }); }, { phys: { mass: 10 + w * 10 }, surfaces: [{ x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, y: h }] }));
  F('a_sack', 'Sack', [5.2, Y2, -7.2], 0.3, g => sackG(g, 0.23, 0.55), { small: true, phys: { mass: 15, soft: true, shapes: [SC(0, 0, 0, 0.22, 0.55)] } });
  F('a_rolled', 'Rolled rug', [3.0, Y2, -7.4], 0.1, g => { g.cyl(-0.8, 0.12, 0, 0.12, 1.6, 14, [0.55, 0.2, 0.14], M.RUG, { rz: -PI / 2, exact: true }); }, { phys: { mass: 6, shapes: [SB(0, 0.12, 0, 1.6, 0.24, 0.24)] } });
  F('a_oldchair', 'Old chair', [7.6, Y2, -5.9], 2.6, g => chairG(g, WD.D, null), { phys: { mass: 6, shapes: chairSh() } });
  F('a_basket', 'Basket', [4.3, Y2, -5.6], 0, g => basketG(g, 0.24, 0.3), { small: true, phys: { mass: 1.2, shapes: [SC(0, 0, 0, 0.24, 0.31)] } });
}
