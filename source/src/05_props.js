// ---------- furniture & props (each one a movable object) ----------
// local frame: origin at the object's floor/base centre; "front" faces local +z (wall items: back against z=0)
const OBJ_DEFS = [];
// kind: floor | wall | door.  wall: L R B F (which wall it hangs on)
function def(name, label, kind, pos, ry, build, opt = {}) { OBJ_DEFS.push(Object.assign({ name, label, kind, pos, ry, build }, opt)); }
const WALL_RY = { L: PI / 2, R: -PI / 2, B: 0, F: PI };
// physics shapes in object-local coords (origin = base centre). m: 'soft' | 'slick' | undefined
const SB = (cx, cy, cz, w, h, d, m) => ({ t: 'box', c: [cx, cy, cz], h: [w / 2, h / 2, d / 2], m });
const SC = (cx, cy, cz, r, h, m) => ({ t: 'cyl', c: [cx, cy + h / 2, cz], r, hh: h / 2, m });
const BOOKC = [[0.50, 0.14, 0.10], [0.22, 0.34, 0.22], [0.17, 0.25, 0.40], [0.56, 0.38, 0.17], [0.62, 0.54, 0.38], [0.36, 0.17, 0.11], [0.28, 0.32, 0.18], [0.45, 0.25, 0.30], [0.66, 0.30, 0.12]];

function standBook(g, w, h, d, col) {
  g.box(-w / 2 + 0.003, h / 2, 0, 0.006, h, d, col, M.BOOK, { exact: true });
  g.box(w / 2 - 0.003, h / 2, 0, 0.006, h, d, col, M.BOOK, { exact: true });
  g.box(0, h / 2, d / 2 - 0.003, w, h, 0.006, col.map(c => c * 0.9), M.BOOK, { exact: true });
  g.box(0, (h - 0.008) / 2, -0.003, w - 0.012, h - 0.008, d - 0.008, [0.80, 0.74, 0.6], M.PAGE, { exact: true });
  for (const t of [0.15, 0.85]) g.box(0, h * t, d / 2 + 0.001, w * 0.98, 0.007, 0.002, [0.62, 0.48, 0.2], M.METAL, { exact: true });
}
function flatBook(g, x, y, z, w, d, t, col, ry = 0) {
  g.push(x, y, z, ry);
  g.box(0, 0.002, 0, w, 0.004, d, col, M.BOOK, { exact: true }); g.box(0, t - 0.002, 0, w, 0.004, d, col, M.BOOK, { exact: true });
  g.box(-w / 2 + 0.002, t / 2, 0, 0.004, t, d, col.map(c => c * 0.88), M.BOOK, { exact: true });
  g.box(0.003, t / 2, 0, w - 0.006, t - 0.006, d - 0.008, [0.80, 0.74, 0.6], M.PAGE, { exact: true });
  g.pop();
}
const knob = (g, x, y, z, r = 0.05, col = C.wood) => g.ell(x, y, z, r, r * 0.9, r, col, M.WOOD, 10);

// ---- bed ----
const BED = { L: 1.98, W: 1.16, mat: { x0: -0.92, x1: 0.92, y0: 0.43, y1: 0.62, z0: -0.53, z1: 0.53 } };
def('bed', 'Bed', 'floor', [-1.98, 0, -0.59], 0, g => {
  srand(101); const hl = BED.L / 2, hz = BED.W / 2 - 0.04;
  for (const z of [-hz, hz]) {
    g.box(-hl + 0.045, 0.52, z, 0.09, 1.04, 0.09, C.woodR, M.WOOD, { g: 1 }); knob(g, -hl + 0.045, 1.08, z, 0.06, C.woodR);
    g.box(hl - 0.045, 0.39, z, 0.09, 0.78, 0.09, C.woodR, M.WOOD, { g: 1 }); knob(g, hl - 0.045, 0.82, z, 0.055, C.woodR);
    g.box(0, 0.36, z, BED.L - 0.1, 0.16, 0.05, C.woodR, M.WOOD, { g: 0 });
  }
  g.box(-hl + 0.045, 0.95, 0, 0.07, 0.1, BED.W - 0.1, C.woodR, M.WOOD, { g: 2 });
  g.box(-hl + 0.045, 0.62, 0, 0.06, 0.07, BED.W - 0.1, C.woodR, M.WOOD, { g: 2 });
  for (let i = -2; i <= 2; i++) g.box(-hl + 0.045, 0.78, i * 0.2, 0.035, 0.32, 0.11, C.woodR, M.WOOD, { g: 1 });
  g.box(-hl + 0.045, 0.32, 0, 0.04, 0.32, BED.W - 0.12, C.woodR, M.PLANK, { g: 1 });
  g.box(hl - 0.045, 0.72, 0, 0.07, 0.08, BED.W - 0.1, C.woodR, M.WOOD, { g: 2 });
  g.box(hl - 0.045, 0.52, 0, 0.035, 0.36, BED.W - 0.12, C.woodR, M.PLANK, { g: 1 });
  const m = BED.mat;
  g.box(0, (m.y0 + m.y1) / 2, 0, m.x1 - m.x0, m.y1 - m.y0, m.z1 - m.z0, [0.78, 0.75, 0.68], M.SHEET, { exact: true });
  g.box(-0.48, m.y1 + 0.022, 0, 0.3, 0.045, BED.W - 0.06, [0.86, 0.82, 0.72], M.SHEET); // folded top sheet
  g.box(-0.48, m.y1 - 0.06, 0, 0.3, 0.16, BED.W - 0.03, [0.84, 0.80, 0.70], M.SHEET);
}, { solid: true, surfaces: [{ x0: -0.92, x1: 0.92, z0: -0.53, z1: 0.53, y: 0.62 }],
  phys: { mass: 60, furn: true, shapes: [SB(0, 0.34, 0, 1.98, 0.18, 1.16), SB(0, 0.53, 0, 1.84, 0.19, 1.06, 'soft'), SB(-0.945, 0.54, 0, 0.09, 1.08, 1.16), SB(0.945, 0.4, 0, 0.09, 0.8, 1.16)] } });
def('pillow', 'Pillow', 'floor', [-2.62, 0.62, -0.59], 0, g => {
  srand(9);
  g.surface(28, 20, (u, v) => { const a = u * TAU, b = v * PI, sb = Math.sin(b), cb = Math.cos(b);
    const sq = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e);
    return [0.2 * sq(Math.cos(a), 0.6) * sq(sb, 0.6), 0.085 + 0.075 * sq(cb, 0.9) * (1 - 0.25 * Math.pow(Math.abs(Math.cos(a)) * sb, 6)), 0.34 * sq(Math.sin(a), 0.6) * sq(sb, 0.6)]; },
    [0.90, 0.86, 0.78], M.SHEET, { flip: true });
}, { phys: { mass: 0.6, soft: true, squash: 0.35 } });

// ---- bookshelf with separate books ----
const SHELF = { W: 1.0, D: 0.32, H: 1.9, ys: [0.07, 0.49, 0.92, 1.35] };
def('bookshelf', 'Bookshelf', 'floor', [-2.28, 0, -2.04], 0, g => {
  srand(202); const { W, D, H } = SHELF;
  for (const s of [-1, 1]) g.box(s * (W / 2 - 0.02), H / 2, 0, 0.04, H, D, C.wood, M.WOOD, { g: 1 });
  g.box(0, H - 0.02, 0.005, W + 0.04, 0.04, D + 0.03, C.wood, M.WOOD, { g: 0 });
  g.box(0, 0.035, 0.01, W - 0.04, 0.07, D - 0.02, C.woodD, M.WOOD, { g: 0 });
  for (const y of SHELF.ys) g.box(0, y + 0.01, 0, W - 0.06, 0.025, D - 0.02, C.woodL, M.WOOD, { g: 0 });
  g.box(0, H / 2, -D / 2 + 0.01, W - 0.04, H - 0.04, 0.02, C.woodD, M.PLANK, { g: 1 });
}, { solid: true, surfaces: [...SHELF.ys.map(y => ({ x0: -0.47, x1: 0.47, z0: -0.15, z1: 0.15, y: y + 0.023 })), { x0: -0.52, x1: 0.52, z0: -0.16, z1: 0.17, y: 1.9 }],
  phys: { mass: 45, furn: true, shapes: [SB(-0.48, 0.95, 0, 0.04, 1.9, 0.32), SB(0.48, 0.95, 0, 0.04, 1.9, 0.32), SB(0, 0.95, -0.15, 1.0, 1.9, 0.02), SB(0, 1.88, 0, 1.04, 0.04, 0.35), ...SHELF.ys.map(y => SB(0, y + 0.01, 0, 0.94, 0.025, 0.3))] } });
(function addBooks() {
  srand(77); const [sx, , sz] = [-2.28, 0, -2.04]; let n = 0;
  for (const [si, from, to] of [[1, -0.44, 0.40], [2, -0.44, 0.10], [3, -0.44, -0.05], [0, -0.1, 0.42]]) {
    let x = from; const y = SHELF.ys[si] + 0.023;
    while (x < to) {
      const w = rr(0.025, 0.055), h = rr(0.19, 0.29), d = rr(0.15, 0.21), col = BOOKC[Math.floor(rnd() * BOOKC.length)];
      const lean = (x > to - 0.08 && rnd() < 0.6) ? -0.16 : 0;
      def('book' + (n++), 'Book', 'floor', [sx + x + w / 2 + (lean ? 0.03 : 0), y, sz + 0.02], 0, g => standBook(g, w, h, d, col), { small: true, rz: lean, phys: { mass: 0.35 } });
      x += w + 0.008 + (rnd() < 0.15 ? 0.02 : 0);
    }
  }
  // a stack lying flat on the middle shelf
  def('bookstack', 'Book stack', 'floor', [sx + 0.28, SHELF.ys[2] + 0.023, sz + 0.02], 0, g => {
    flatBook(g, 0, 0, 0, 0.16, 0.22, 0.035, BOOKC[2]); flatBook(g, 0.005, 0.035, 0, 0.15, 0.21, 0.03, BOOKC[0], 0.08); flatBook(g, 0, 0.065, 0, 0.14, 0.2, 0.028, BOOKC[4], -0.05);
  }, { small: true });
})();
def('toyplane', 'Toy plane', 'floor', [-2.1, SHELF.ys[3] + 0.023, -2.02], 0.4, g => {
  srand(5); g.box(0, 0.045, 0, 0.24, 0.045, 0.045, C.woodL, M.WOOD, { g: 0 }); g.box(0.02, 0.07, 0, 0.07, 0.012, 0.3, C.woodL, M.WOOD, { g: 2 });
  g.box(-0.11, 0.09, 0, 0.04, 0.05, 0.012, C.woodL, M.WOOD); g.box(-0.11, 0.07, 0, 0.035, 0.01, 0.1, C.woodL, M.WOOD);
  g.box(0.125, 0.045, 0, 0.01, 0.1, 0.012, C.woodD, M.WOOD); g.cyl(-0.02, 0, 0, 0.008, 0.025, 6, C.woodD, M.WOOD);
}, { small: true });
def('jar1', 'Jar', 'floor', [-2.55, SHELF.ys[3] + 0.023, -2.03], 0, g => { srand(8); g.cyl(0, 0, 0, 0.045, 0.11, 12, [0.55, 0.42, 0.26], M.CLAY); g.cyl(0, 0.11, 0, 0.03, 0.025, 10, C.woodD, M.WOOD); }, { small: true });
def('jar2', 'Jar', 'floor', [-1.95, SHELF.ys[1] + 0.023, -2.02], 0, g => { srand(18); g.cyl(0, 0, 0, 0.05, 0.13, 12, [0.42, 0.40, 0.33], M.CLAY, { r2: 0.04 }); }, { small: true });
def('ivy', 'Ivy plant', 'floor', [-2.45, 1.9, -2.03], 0, g => { g.plant(0, 0, 0, 0.26, 0.55, C.clay, 31); }, { small: true });
def('shelfbox', 'Little box', 'floor', [-2.5, SHELF.ys[0] + 0.023, -2.03], 0, g => { srand(4); g.box(0, 0.07, 0, 0.26, 0.14, 0.2, C.woodL, M.WOOD); g.box(0, 0.145, 0, 0.27, 0.015, 0.21, C.wood, M.WOOD); }, { small: true });

// ---- desk & what's on it ----
const DESK = { W: 1.36, D: 0.62, H: 0.765 };
def('desk', 'Desk', 'floor', [0.85, 0, -1.9], 0, g => {
  srand(303); const { W, D, H } = DESK;
  g.box(0, H - 0.0225, 0, W, 0.045, D, C.woodL, M.WOOD, { g: 0 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * (W / 2 - 0.05), (H - 0.045) / 2, sz * (D / 2 - 0.05), 0.06, H - 0.045, 0.06, C.wood, M.WOOD, { g: 1 });
  g.box(-0.43, H - 0.09, D / 2 - 0.05, 0.38, 0.09, 0.025, C.wood, M.WOOD, { g: 0 }); g.box(0.6, H - 0.09, D / 2 - 0.05, 0.05, 0.09, 0.025, C.wood, M.WOOD, { g: 0 });
  for (const sx of [-1, 1]) g.box(sx * (W / 2 - 0.05), H - 0.09, 0, 0.025, 0.09, D - 0.1, C.wood, M.WOOD, { g: 2 });
  g.box(0, H - 0.09, -D / 2 + 0.05, W - 0.12, 0.09, 0.025, C.wood, M.WOOD, { g: 0 });
  g.box(0.25, H - 0.142, 0, 0.5, 0.012, D - 0.1, C.woodD, M.WOOD, { g: 2 }); // drawer runner shelf
  for (const sx of [-1, 1]) g.box(sx * (W / 2 - 0.05), 0.12, 0, 0.03, 0.03, D - 0.1, C.wood, M.WOOD, { g: 2 });
}, { solid: true, surfaces: [{ x0: -0.68, x1: 0.68, z0: -0.31, z1: 0.31, y: DESK.H }],
  phys: { mass: 30, furn: true, shapes: [SB(0, DESK.H - 0.0225, 0, DESK.W, 0.045, DESK.D), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => SB(a * 0.63, 0.36, b * 0.26, 0.06, 0.72, 0.06)), SB(0.25, DESK.H - 0.142, 0, 0.5, 0.012, 0.52)] } });
def('drawer', 'Drawer', 'part', [0, 0, 0], 0, g => {
  srand(31); const w = 0.44, d = 0.5, h = 0.075, H = DESK.H - 0.135;
  g.box(0, H, 0, w - 0.02, 0.01, d - 0.02, C.woodL, M.WOOD, { g: 2 });
  for (const s of [-1, 1]) g.box(s * (w / 2 - 0.01), H + h / 2, 0, 0.012, h, d, C.woodL, M.WOOD, { g: 2 });
  g.box(0, H + h / 2, -d / 2 + 0.006, w, h, 0.012, C.woodL, M.WOOD, { g: 0 });
  g.box(0, H + h / 2, d / 2 + 0.005, w + 0.02, h + 0.012, 0.02, C.woodL, M.WOOD, { g: 0 });
  g.ell(0, H + h / 2, d / 2 + 0.024, 0.016, 0.016, 0.014, C.metal, M.METAL, 10);
}, { parent: 'desk', joint: { type: 'slide', p: [0.25, 0, 0.0], axis: [0, 0, 1], min: 0, max: 0.36, start: 0 },
  phys: { shapes: [SB(0, DESK.H - 0.13, 0, 0.42, 0.01, 0.48), SB(-0.21, DESK.H - 0.1, 0, 0.012, 0.075, 0.5), SB(0.21, DESK.H - 0.1, 0, 0.012, 0.075, 0.5), SB(0, DESK.H - 0.1, -0.245, 0.44, 0.075, 0.012), SB(0, DESK.H - 0.1, 0.255, 0.46, 0.085, 0.02)] } });
def('openbook', 'Open book', 'floor', [0.75, DESK.H, -1.72], 0.12, g => {
  srand(3); g.box(0, 0.004, 0, 0.42, 0.008, 0.29, [0.36, 0.20, 0.12], M.BOOK, { exact: true });
  for (const s of [-1, 1]) { g.push(s * 0.103, 0.008, 0, 0, 0, -s * 0.07); g.box(0, 0.008, 0, 0.2, 0.016, 0.27, [0.86, 0.80, 0.66], M.PAGE, { exact: true }); g.pop(); }
}, { small: true });
def('deskbooks', 'Books', 'floor', [0.35, DESK.H, -1.75], -0.2, g => {
  flatBook(g, 0, 0, 0, 0.2, 0.26, 0.04, BOOKC[5]); flatBook(g, 0.01, 0.04, 0, 0.18, 0.24, 0.035, BOOKC[1], 0.1); flatBook(g, 0, 0.075, 0.01, 0.17, 0.22, 0.03, BOOKC[3], -0.06);
}, { small: true });
def('pencils', 'Pencil cup', 'floor', [1.15, DESK.H, -1.82], 0, g => {
  srand(14); g.cyl(0, 0, 0, 0.045, 0.11, 16, [0.50, 0.30, 0.16], M.CLAY, { caps: false }); g.cyl(0, 0, 0, 0.045, 0.008, 16, [0.45, 0.27, 0.14], M.CLAY);
  g.cyl(0, 0.002, 0, 0.041, 0.106, 16, [0.30, 0.18, 0.1], M.CLAY, { caps: false });
}, { small: true, phys: { mass: 0.25, shapes: [SB(0, 0.004, 0, 0.09, 0.008, 0.09), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => Object.assign(SB(Math.cos(i * PI / 4) * 0.042, 0.055, Math.sin(i * PI / 4) * 0.042, 0.008, 0.11, 0.036), { ry: -i * PI / 4 }))] } });
[[0.7, 0.55, 0.2], [0.3, 0.45, 0.25], [0.6, 0.2, 0.15], [0.75, 0.62, 0.35], [0.25, 0.35, 0.5], [0.62, 0.32, 0.18]].forEach((pc, i) => {
  const a = i * 1.05;
  def('pencil' + i, 'Pencil', 'floor', [1.15 + Math.cos(a) * 0.018, DESK.H + 0.012, -1.82 + Math.sin(a) * 0.018], a, g => {
    srand(60 + i); g.box(0, 0.08, 0, 0.011, 0.15, 0.011, pc, M.PAINT, { r: 0.004 }); g.cyl(0, 0.155, 0, 0.0055, 0.018, 6, [0.85, 0.72, 0.5], M.WOOD, { r2: 0.001 });
    g.box(0, 0.006, 0, 0.012, 0.012, 0.012, [0.75, 0.45, 0.45], M.PAINT, { r: 0.004 });
  }, { small: true, rz: (i - 2.5) * 0.06, phys: { mass: 0.01 } });
});
def('lantern', 'Lantern', 'floor', [1.32, DESK.H, -1.68], 0.3, g => {
  srand(6); g.cyl(0, 0, 0, 0.075, 0.03, 14, C.metal, M.METAL); g.cyl(0, 0.03, 0, 0.065, 0.02, 14, C.brass, M.METAL);
  g.cyl(0, 0.05, 0, 0.055, 0.16, 14, [1.0, 0.72, 0.35], M.GLOW, { r2: 0.05 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.box(Math.cos(a) * 0.062, 0.13, Math.sin(a) * 0.062, 0.008, 0.18, 0.008, C.metal, M.METAL); }
  g.cyl(0, 0.21, 0, 0.07, 0.03, 14, C.metal, M.METAL, { r2: 0.04 }); g.cyl(0, 0.24, 0, 0.02, 0.03, 8, C.metal, M.METAL);
  for (let i = 0; i < 10; i++) { const a = i / 9 * PI; g.box(Math.cos(a) * 0.06, 0.27 + Math.sin(a) * 0.06, 0, 0.012, 0.012, 0.008, C.metal, M.METAL, { rz: a }); }
  g.ell(0, 0.105, 0, 0.012, 0.03, 0.012, [1.0, 0.75, 0.3], M.FLAME, 8);
}, { small: true, lamp: [0, 0.11, 0] });
def('chair', 'Chair', 'floor', [0.85, 0, -1.3], 0.12, g => {
  srand(404); const s = 0.21, sh = 0.46;
  g.box(0, sh - 0.018, 0, 0.44, 0.036, 0.42, C.woodL, M.WOOD, { g: 0 });
  for (const sx of [-1, 1]) {
    g.box(sx * s * 0.92, (sh - 0.036) / 2, -s * 0.9, 0.04, sh - 0.036, 0.04, C.wood, M.WOOD, { g: 1 });
    g.box(sx * s * 0.92, 0.5, s * 0.92, 0.045, 1.0, 0.045, C.wood, M.WOOD, { g: 1, rx: -0.06 });
    g.box(sx * s * 0.92, 0.16, 0, 0.025, 0.025, 0.36, C.wood, M.WOOD, { g: 2 });
  }
  g.box(0, 0.93, s * 0.95 + 0.03, 0.44, 0.1, 0.035, C.woodL, M.WOOD, { g: 0, rx: -0.06 });
  g.box(0, 0.62, s * 0.93 + 0.012, 0.4, 0.04, 0.025, C.wood, M.WOOD, { g: 0, rx: -0.06 });
  for (const x of [-0.1, 0, 0.1]) g.box(x, 0.76, s * 0.94 + 0.02, 0.05, 0.3, 0.02, C.woodL, M.WOOD, { g: 1, rx: -0.06 });
}, { solid: true, surfaces: [{ x0: -0.2, x1: 0.2, z0: -0.2, z1: 0.2, y: 0.46 }] });
def('stool', 'Stool', 'floor', [2.55, 0, -1.95], 0.3, g => {
  srand(505); g.box(0, 0.44, 0, 0.32, 0.04, 0.3, C.woodL, M.WOOD);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * 0.12, 0.21, sz * 0.11, 0.035, 0.43, 0.035, C.wood, M.WOOD, { g: 1, rz: sx * 0.08, rx: -sz * 0.08 });
  g.box(0, 0.15, 0, 0.25, 0.02, 0.02, C.wood, M.WOOD);
}, { solid: true, surfaces: [{ x0: -0.16, x1: 0.16, z0: -0.15, z1: 0.15, y: 0.46 }] });
def('sillplant', 'Plant', 'floor', [0.25, 0.965, -2.15], 0, g => { g.plant(0, 0, 0, 0.22, 0, C.clay, 41); }, { small: true });
def('sillbooks', 'Books', 'floor', [1.4, 0.965, -2.14], 0.05, g => { flatBook(g, 0, 0, 0, 0.16, 0.2, 0.03, BOOKC[6]); flatBook(g, 0, 0.03, 0, 0.15, 0.19, 0.025, BOOKC[0], 0.1); }, { small: true });
def('basket1', 'Basket', 'floor', [-0.95, 0, -1.98], 0, g => {
  srand(9); g.cyl(0, 0, 0, 0.17, 0.36, 18, C.wick, M.WICKER, { r2: 0.21, caps: false }); g.cyl(0, 0, 0, 0.17, 0.01, 18, C.wick, M.WICKER);
  g.cyl(0, 0.35, 0, 0.215, 0.03, 18, C.wick.map(c => c * 0.85), M.WICKER);
}, { solid: true });

// ---- rug ----
// ---- chest by the bed + toys ----
def('chest', 'Chest', 'floor', [-1.97, 0, 0.78], 0, g => {
  srand(606); const L = 1.0, D = 0.56, H = 0.44, t = 0.04;
  g.box(0, 0.05, 0, L, 0.06, D, C.woodR, M.PLANK, { g: 0 });
  for (const s of [-1, 1]) { g.box(0, H / 2, s * (D / 2 - t / 2), L, H, t, C.woodR, M.PLANK, { g: 0 }); g.box(s * (L / 2 - t / 2), H / 2, 0, t, H, D - 2 * t, C.woodR, M.PLANK, { g: 2 }); }
  g.box(0, 0.08, 0, L - 2 * t, 0.01, D - 2 * t, [0.25, 0.14, 0.08], M.WOOD, { g: 0 });
  for (const x of [-0.36, 0.36]) for (const s of [-1, 1]) g.box(x, H / 2, s * (D / 2 + 0.004), 0.05, H, 0.008, C.metal, M.METAL);
  g.box(0, H - 0.07, D / 2 + 0.008, 0.08, 0.08, 0.012, C.brass, M.METAL);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * L / 2, 0.03, sz * D / 2, 0.06, 0.06, 0.06, C.metal, M.METAL);
}, { solid: true, surfaces: [{ x0: -0.5, x1: 0.5, z0: -0.28, z1: 0.28, y: 0.485 }],
  phys: { mass: 25, furn: true, shapes: [SB(0, 0.05, 0, 1.0, 0.06, 0.56), SB(0, 0.22, -0.26, 1.0, 0.44, 0.04), SB(0, 0.22, 0.26, 1.0, 0.44, 0.04), SB(-0.48, 0.22, 0, 0.04, 0.44, 0.48), SB(0.48, 0.22, 0, 0.04, 0.44, 0.48)] } });
def('chestlid', 'Chest lid', 'part', [0, 0, 0], 0, g => {
  srand(607); const L = 1.03, D = 0.59;
  g.box(0, 0.025, D / 2, L, 0.05, D, C.wood, M.WOOD, { g: 0, r: 0.012 });
  for (const x of [-0.36, 0.36]) g.box(x, 0.052, D / 2, 0.05, 0.006, D + 0.01, C.metal, M.METAL);
  g.box(0, -0.03, D + 0.008, 0.025, 0.05, 0.012, C.metal, M.METAL);
}, { parent: 'chest', joint: { type: 'hinge', p: [0, 0.44, -0.295], axis: [1, 0, 0], min: -1.95, max: 0, start: 0 }, phys: { shapes: [SB(0, 0.025, 0.295, 1.03, 0.05, 0.59)] } });
def('truck', 'Toy truck', 'floor', [-2.05, 0.485, 0.78], 0.3, g => {
  srand(7); g.box(0.02, 0.065, 0, 0.26, 0.06, 0.12, [0.62, 0.36, 0.16], M.WOOD, { g: 0 }); g.box(-0.08, 0.12, 0, 0.08, 0.07, 0.11, [0.62, 0.36, 0.16], M.WOOD);
  g.box(0.06, 0.11, 0, 0.14, 0.03, 0.12, [0.70, 0.45, 0.20], M.WOOD);
  for (const x of [-0.08, 0.09]) for (const z of [-0.065, 0.065]) g.cyl(x, 0.035, z - Math.sign(z) * 0.01, 0.035, 0.02, 12, C.woodD, M.WOOD, { rx: PI / 2 * Math.sign(z) });
}, { small: true });
def('boat', 'Sailboat', 'floor', [-1.7, 0.485, 0.74], -0.3, g => {
  srand(70); g.push(0, 0.05, 0); g.ell(0, 0, 0, 0.16, 0.05, 0.055, [0.55, 0.20, 0.10], M.WOOD, 12); g.pop();
  g.box(0, 0.075, 0, 0.3, 0.012, 0.09, [0.85, 0.80, 0.68], M.WOOD);
  g.cyl(0.0, 0.08, 0, 0.006, 0.3, 6, C.woodD, M.WOOD);
  g.tri([0.01, 0.12, 0.003], [0.01, 0.37, 0.003], [0.15, 0.12, 0.003], [0.92, 0.88, 0.78], M.SHEET);
  g.tri([-0.01, 0.12, 0.003], [-0.12, 0.12, 0.003], [-0.01, 0.32, 0.003], [0.90, 0.86, 0.76], M.SHEET);
  g.tri([0, 0.38, 0], [0, 0.35, 0], [0.06, 0.365, 0], [0.7, 0.18, 0.1], M.PAINT);
}, { small: true });
def('chestbooks', 'Books', 'floor', [-2.3, 0.485, 0.8], 0.15, g => { flatBook(g, 0, 0, 0, 0.17, 0.23, 0.035, BOOKC[1]); flatBook(g, 0, 0.035, 0, 0.16, 0.21, 0.03, BOOKC[8], -0.12); }, { small: true });

// ---- crate by the front wall ----
def('crate', 'Storage crate', 'floor', [-2.15, 0, 1.85], 0, g => {
  srand(707); const L = 1.6, D = 0.68, H = 0.66;
  g.box(0, H / 2, 0, L, H, D, [0.44, 0.26, 0.13], M.PLANK, { g: 0 });
  g.box(0, H - 0.015, 0, L + 0.02, 0.03, D + 0.02, C.wood, M.WOOD, { g: 0 });
  for (const sx of [-1, 1]) g.box(sx * (L / 2 - 0.04), H / 2, D / 2 + 0.006, 0.08, H, 0.012, C.woodD, M.WOOD, { g: 1 });
  g.box(0, H / 2, D / 2 + 0.006, 0.06, H, 0.012, C.woodD, M.WOOD, { g: 1 });
}, { solid: true, surfaces: [{ x0: -0.8, x1: 0.8, z0: -0.34, z1: 0.34, y: 0.66 }] });
def('basket2', 'Basket', 'floor', [-2.6, 0.66, 1.82], 0, g => { srand(19); g.cyl(0, 0, 0, 0.17, 0.2, 18, C.wick, M.WICKER, { r2: 0.19 }); g.cyl(0, 0.19, 0, 0.195, 0.025, 18, C.wick.map(c => c * 0.85), M.WICKER); }, { small: true });
def('suitcase', 'Suitcase', 'floor', [-1.9, 0.66, 1.84], 0.05, g => {
  srand(29); g.box(0, 0.09, 0, 0.62, 0.18, 0.4, [0.40, 0.22, 0.12], M.LEATHER); g.box(0, 0.09, 0, 0.635, 0.03, 0.415, [0.30, 0.16, 0.09], M.LEATHER);
  for (const x of [-0.18, 0.18]) g.box(x, 0.09, 0, 0.04, 0.185, 0.41, [0.26, 0.14, 0.08], M.LEATHER);
  g.box(0, 0.12, 0.215, 0.14, 0.025, 0.03, [0.26, 0.14, 0.08], M.LEATHER); g.box(-0.29, 0.14, 0.18, 0.025, 0.025, 0.025, C.brass, M.METAL); g.box(0.29, 0.14, 0.18, 0.025, 0.025, 0.025, C.brass, M.METAL);
}, { small: true, surfaces: [{ x0: -0.3, x1: 0.3, z0: -0.2, z1: 0.2, y: 0.18 }] });

// ---- wardrobe beside the door ----
def('wardrobe', 'Wardrobe', 'floor', [2.05, 0, 1.93], PI, g => {
  srand(808); const W = 1.15, D = 0.55, H = 1.96, t = 0.035;
  g.box(0, H / 2 + 0.04, -D / 2 + t / 2, W, H - 0.08, t, C.wood, M.PLANK, { g: 1 });
  for (const s of [-1, 1]) g.box(s * (W / 2 - t / 2), H / 2 + 0.04, 0, t, H - 0.08, D, C.wood, M.WOOD, { g: 1 });
  g.box(0, 0.04, 0.01, W + 0.03, 0.08, D + 0.02, C.woodD, M.WOOD, { g: 0 });
  g.box(0, H + 0.02, 0.01, W + 0.07, 0.07, D + 0.05, C.woodD, M.WOOD, { g: 0 });
  g.box(0, 1.25, 0, W - 2 * t, 0.025, D - t, C.woodL, M.WOOD, { g: 0 });
  g.cyl(-W / 2 + 0.05, 1.7, 0, 0.012, W - 0.1, 8, C.woodD, M.WOOD, { rz: -PI / 2 });
}, { solid: true, surfaces: [{ x0: -0.6, x1: 0.6, z0: -0.29, z1: 0.3, y: 2.05 }],
  phys: { mass: 50, furn: true, shapes: [SB(0, 1.0, -0.26, 1.15, 1.96, 0.035), SB(-0.56, 1.0, 0, 0.035, 1.96, 0.55), SB(0.56, 1.0, 0, 0.035, 1.96, 0.55), SB(0, 0.04, 0, 1.15, 0.08, 0.55), SB(0, 2.0, 0, 1.2, 0.07, 0.6), SB(0, 1.25, 0, 1.08, 0.025, 0.5)] } });
for (const s of [-1, 1]) def('wdoor' + (s < 0 ? 'L' : 'R'), 'Wardrobe door', 'part', [0, 0, 0], 0, g => {
  srand(810 + s); const w = 0.57, H = 1.96;
  g.box(-s * w / 2, H / 2 + 0.04, 0.01, w - 0.01, H - 0.2, 0.02, C.woodL, M.PLANK, { g: 1 });
  for (const y of [0.4, 1.0, 1.6]) g.box(-s * w / 2, y, 0.024, w - 0.07, 0.06, 0.012, C.wood, M.WOOD, { g: 0 });
  g.box(-s * (w - 0.06), 1.05, 0.035, 0.016, 0.14, 0.016, C.metal, M.METAL);
}, { parent: 'wardrobe', joint: { type: 'hinge', p: [s * 0.575, 0, 0.275], axis: [0, 1, 0], min: s < 0 ? -1.9 : 0, max: s < 0 ? 0 : 1.9, start: 0 }, phys: { shapes: [SB(-s * 0.285, 1.0, 0.01, 0.56, 1.76, 0.022)] } });
def('basket3', 'Basket', 'floor', [2.3, 2.05, 1.95], 0, g => { srand(39); g.cyl(0, 0, 0, 0.16, 0.18, 18, C.wick, M.WICKER, { r2: 0.18 }); g.cyl(0, 0.17, 0, 0.185, 0.025, 18, C.wick.map(c => c * 0.85), M.WICKER); }, { small: true });
def('topbox', 'Box', 'floor', [1.8, 2.05, 1.97], 0.1, g => { srand(49); g.box(0, 0.11, 0, 0.36, 0.22, 0.32, C.woodR, M.PLANK, { g: 0 }); g.box(0, 0.225, 0, 0.38, 0.03, 0.34, C.wood, M.WOOD); });

// ---- door (swings on its hinge) ----
def('door', 'Door', 'part', [0, 0, 0], 0, g => {
  srand(909); const W = DOOR.x1 - DOOR.x0 - 0.01, H = DOOR.y1 - 0.01;
  g.box(-W / 2, H / 2, 0, W, H, 0.045, [0.46, 0.27, 0.13], M.PLANK, { g: 1 });
  for (const y of [0.3, 1.0, 1.7]) g.box(-W / 2, y, -0.035, W - 0.08, 0.11, 0.03, C.wood, M.WOOD, { g: 0 });
  g.box(-W / 2, 0.65, -0.035, 0.1, 0.8, 0.028, C.wood, M.WOOD, { g: 1, rz: 0.75 });
  g.box(-W / 2, 1.35, -0.035, 0.1, 0.8, 0.028, C.wood, M.WOOD, { g: 1, rz: 0.75 });
  for (const y of [0.3, 1.7]) g.box(-0.12, y, -0.05, 0.22, 0.04, 0.01, C.metal, M.METAL);
  for (const zz of [-1, 1]) { g.box(-W + 0.1, 1.0, zz * 0.03, 0.08, 0.12, 0.01, C.metal, M.METAL);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.box(-W + 0.1 + Math.cos(a) * 0.045, 0.95 + Math.sin(a) * 0.045, zz * 0.045, 0.012, 0.012, 0.012, C.metal, M.METAL); } }
}, { parent: null, joint: { type: 'hinge', p: [DOOR.x1, 0, ROOM.hd - 0.02], axis: [0, 1, 0], min: -1.7, max: 0, start: -1.12, door: true }, phys: { shapes: [SB(-(DOOR.x1 - DOOR.x0) / 2, DOOR.y1 / 2, 0, DOOR.x1 - DOOR.x0 - 0.01, DOOR.y1 - 0.01, 0.06)] } });

// ---- left wall: map, family photo, sketches ----
def('map', 'Map', 'wall', [-ROOM.hw, 1.55, -0.95], WALL_RY.L, g => {
  const W = 0.95, H = 0.66; g.surface(12, 9, (u, v) => [(u - 0.5) * W, (v - 0.5) * H, 0.012 + 0.004 * Math.sin(u * 7)], [1, 1, 1], M.MAP, { exact: true });
  for (const [x, y] of [[-W / 2 + 0.03, H / 2 - 0.03], [W / 2 - 0.03, H / 2 - 0.03], [-W / 2 + 0.03, -H / 2 + 0.03], [W / 2 - 0.03, -H / 2 + 0.03]]) g.ell(x, y, 0.016, 0.008, 0.008, 0.005, C.brass, M.METAL, 6);
}, { wall: 'L', w: 0.95, h: 0.66 });
const picFrame = (g, W, H, mat, col = C.woodD) => {
  g.box(0, 0, 0.015, W, H, 0.03, col, M.WOOD);
  g.quad([-W / 2 + 0.04, -H / 2 + 0.04, 0.031], [W / 2 - 0.04, -H / 2 + 0.04, 0.031], [W / 2 - 0.04, H / 2 - 0.04, 0.031], [-W / 2 + 0.04, H / 2 - 0.04, 0.031], [1, 1, 1], mat, [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 0, 1]);
};
def('photo', 'Family photo', 'wall', [-ROOM.hw, 1.5, -0.12], WALL_RY.L, g => picFrame(g, 0.34, 0.28, M.PHOTO), { wall: 'L', w: 0.34, h: 0.28 });
const sketch = (g, W, H) => { g.surface(6, 8, (u, v) => [(u - 0.5) * W, (v - 0.5) * H, 0.006], [1, 1, 1], M.SKETCH, { exact: true }); g.ell(0, H / 2 - 0.02, 0.01, 0.008, 0.008, 0.006, [0.6, 0.15, 0.1], M.PAINT, 6); };
def('sketch1', 'Sketch', 'wall', [-ROOM.hw, 1.32, -1.75], WALL_RY.L, g => sketch(g, 0.2, 0.26), { wall: 'L', w: 0.2, h: 0.26 });
def('sketch2', 'Sketch', 'wall', [-ROOM.hw, 1.35, 0.32], WALL_RY.L, g => sketch(g, 0.18, 0.22), { wall: 'L', w: 0.18, h: 0.22 });

// ---- right wall: hooks, hat, coat, shelf, backpack, scarf, pictures ----
def('hookrail', 'Hook rail', 'wall', [ROOM.hw, 1.78, -1.55], WALL_RY.R, g => {
  srand(3); g.box(0, 0, 0.015, 0.6, 0.08, 0.03, C.woodD, M.WOOD, { g: 0 });
  for (const x of [-0.2, 0, 0.2]) { g.cyl(x, 0, 0.03, 0.012, 0.07, 6, C.woodD, M.WOOD, { rx: PI / 2 }); }
}, { wall: 'R', w: 0.6, h: 0.08 });
def('hat', 'Straw hat', 'wall', [ROOM.hw, 1.66, -1.75], WALL_RY.R, g => {
  srand(2); g.push(0, 0, 0.04, 0, PI / 2 - 0.15, 0);
  g.cyl(0, 0, 0, 0.2, 0.012, 20, C.straw, M.STRAW); g.cyl(0, 0.012, 0, 0.1, 0.09, 16, C.straw, M.STRAW, { r2: 0.085 }); g.cyl(0, 0.012, 0, 0.102, 0.025, 16, [0.40, 0.22, 0.12], M.WOOL);
  g.pop();
}, { wall: 'R', w: 0.4, h: 0.4, hangOpt: { pivot: [0, 0.17, 0.03] }, phys: { mass: 0.2 } });
def('coat', 'Coat', 'wall', [ROOM.hw, 1.76, -1.33], WALL_RY.R, g => {
  srand(4); const rows = 7, cols = 10;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const f = (u, v) => { const w = lerp(0.12, 0.24, Math.min(1, v * 3)) + v * 0.06; return [(u - 0.5) * 2 * w, -v * 0.85, 0.05 + Math.sin(u * TAU * 2.5 + v * 2) * 0.018 + v * 0.03 + Math.sin(u * PI) * 0.05]; };
    const u0 = i / cols, u1 = (i + 1) / cols, v0 = j / rows, v1 = (j + 1) / rows;
    g.quad(f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1), C.scarf.map(c => c * 0.9), M.WOOL, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  }
  g.ell(0, -0.02, 0.06, 0.1, 0.05, 0.05, C.scarf.map(c => c * 0.85), M.WOOL, 8);
}, { wall: 'R', w: 0.45, h: 0.9, hangOpt: { pivot: [0, 0, 0.05] }, phys: { mass: 1.2, shapes: [SB(0, -0.42, 0.07, 0.42, 0.84, 0.08, 'soft')] } });
def('wallshelf', 'Wall shelf', 'wall', [ROOM.hw, 1.72, -0.55], WALL_RY.R, g => {
  srand(5); g.box(0, 0, 0.11, 0.72, 0.035, 0.22, C.woodL, M.WOOD, { g: 0 });
  for (const x of [-0.26, 0.26]) { g.box(x, -0.1, 0.012, 0.03, 0.2, 0.025, C.woodD, M.WOOD); g.box(x, -0.08, 0.08, 0.025, 0.025, 0.15, C.woodD, M.WOOD, { rx: 0.7 }); }
  g.box(0, -0.3, 0.015, 0.72, 0.07, 0.03, C.woodD, M.WOOD, { g: 0 });
  for (const x of [-0.24, 0, 0.24]) g.cyl(x, -0.3, 0.03, 0.011, 0.07, 6, C.woodD, M.WOOD, { rx: PI / 2 });
}, { wall: 'R', w: 0.72, h: 0.4, surfaces: [{ x0: -0.36, x1: 0.36, z0: 0.0, z1: 0.22, y: 0.0175 }] });
def('shelfplant', 'Plant', 'floor', [ROOM.hw - 0.12, 1.7375, -0.38], 0, g => { g.plant(0, 0, 0, 0.2, 0.45, C.clay, 51); }, { small: true });
def('shelfjar', 'Jar', 'floor', [ROOM.hw - 0.11, 1.7375, -0.75], 0, g => { srand(28); g.cyl(0, 0, 0, 0.045, 0.12, 12, [0.48, 0.40, 0.30], M.CLAY); g.cyl(0, 0.12, 0, 0.03, 0.02, 10, C.woodD, M.WOOD); }, { small: true });
def('shelfbook', 'Book', 'floor', [ROOM.hw - 0.11, 1.7375, -0.62], -PI / 2, g => standBook(g, 0.04, 0.2, 0.15, BOOKC[3]), { small: true });
def('backpack', 'Backpack', 'wall', [ROOM.hw, 1.37, -0.68], WALL_RY.R, g => {
  srand(6); const c = [0.48, 0.20, 0.12];
  g.push(0, -0.2, 0.09); g.ell(0, 0, 0, 0.16, 0.2, 0.08, c, M.LEATHER, 12, { lumpy: 0.04 }); g.pop();
  g.box(0, -0.08, 0.15, 0.3, 0.16, 0.04, c.map(x => x * 0.85), M.LEATHER, { rx: -0.15 });
  for (const x of [-0.08, 0.08]) g.box(x, -0.18, 0.175, 0.03, 0.12, 0.01, [0.3, 0.14, 0.08], M.LEATHER);
  g.push(0, -0.3, 0.17); g.ell(0, 0, 0, 0.1, 0.06, 0.04, c.map(x => x * 0.9), M.LEATHER, 10); g.pop();
  g.box(0, 0.0, 0.04, 0.04, 0.06, 0.04, [0.3, 0.14, 0.08], M.LEATHER);
}, { wall: 'R', w: 0.32, h: 0.45, hangOpt: { pivot: [0, 0.02, 0.04] }, phys: { mass: 1.0, shapes: [SB(0, -0.2, 0.1, 0.32, 0.42, 0.16, 'soft')] } });
def('scarf', 'Scarf', 'wall', [ROOM.hw, 1.4, -0.31], WALL_RY.R, g => {
  srand(7);
  for (const [ox, len] of [[-0.045, 0.62], [0.05, 0.5]]) for (let j = 0; j < 8; j++) {
    const v0 = j / 8, v1 = (j + 1) / 8, f = (u, v) => [ox + (u - 0.5) * 0.1 + Math.sin(v * 4) * 0.01, -v * len, 0.05 + v * 0.03 + Math.sin(u * PI) * 0.012];
    g.quad(f(0, v0), f(1, v0), f(1, v1), f(0, v1), C.scarf, M.WOOL, [[0, v0], [1, v0], [1, v1], [0, v1]]);
  }
  g.ell(0, 0, 0.05, 0.1, 0.035, 0.035, C.scarf, M.WOOL, 8);
}, { wall: 'R', w: 0.2, h: 0.65, hangOpt: { pivot: [0, 0, 0.05] }, phys: { mass: 0.3, shapes: [SB(0, -0.3, 0.06, 0.2, 0.6, 0.04, 'soft')] } });
def('painting', 'Picture', 'wall', [ROOM.hw, 1.38, 0.55], WALL_RY.R, g => picFrame(g, 0.32, 0.24, M.SKETCH), { wall: 'R', w: 0.32, h: 0.24 });
def('sketch3', 'Sketch', 'wall', [ROOM.hw, 1.45, -1.0], WALL_RY.R, g => sketch(g, 0.16, 0.2), { wall: 'R', w: 0.16, h: 0.2 });

// ---- floor by the right wall ----
def('boots', 'Boots', 'floor', [2.62, 0, -0.95], -PI / 2 + 0.2, g => {
  srand(8); const c = [0.36, 0.20, 0.11];
  for (const x of [-0.075, 0.075]) {
    g.push(x, 0, 0, rr(-0.1, 0.1)); g.push(0, 0.05, 0.04); g.ell(0, 0, 0, 0.055, 0.05, 0.13, c, M.LEATHER, 10); g.pop();
    g.cyl(0, 0.02, -0.03, 0.055, 0.22, 10, c, M.LEATHER, { r2: 0.05 }); g.box(0, 0.01, 0.02, 0.11, 0.02, 0.27, [0.18, 0.1, 0.06], M.LEATHER); g.pop();
  }
}, { small: true });
def('roundstool', 'Round stool', 'floor', [2.62, 0, -0.28], 0, g => {
  srand(9); g.cyl(0, 0.42, 0, 0.17, 0.045, 18, C.woodL, M.WOOD);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.box(Math.cos(a) * 0.1, 0.21, Math.sin(a) * 0.1, 0.035, 0.44, 0.035, C.wood, M.WOOD, { g: 1, ry: -a, rz: 0.1 }); }
  g.cyl(0, 0.15, 0, 0.1, 0.02, 12, C.wood, M.WOOD);
}, { solid: true, surfaces: [{ x0: -0.15, x1: 0.15, z0: -0.15, z1: 0.15, y: 0.465 }] });
def('basket4', 'Basket', 'floor', [2.68, 0, 0.42], 0, g => {
  srand(10); g.cyl(0, 0, 0, 0.2, 0.34, 18, C.wick, M.WICKER, { r2: 0.23 }); g.cyl(0, 0.33, 0, 0.235, 0.03, 18, C.wick.map(c => c * 0.85), M.WICKER);
  for (const s of [-1, 1]) g.box(s * 0.22, 0.36, 0, 0.02, 0.06, 0.06, C.wick, M.WICKER);
}, { solid: true });

// ---- page that flips on the open book ----
def('page', 'Page', 'part', [0, 0, 0], 0, g => { g.box(0.1, 0.002, 0, 0.198, 0.003, 0.265, [0.88, 0.82, 0.68], M.PAGE, { exact: true, r: 0.001 }); },
  { parent: 'openbook', noCollide: true, joint: { type: 'flip', p: [0, 0.018, 0], axis: [0, 0, 1], min: 0, max: PI, start: 0 } });

// ---- the dog's corner (new coordinates: placed in the bigger room as-is) ----
const DOGBED = { a: 0.46, b: 0.40, rt: 0.12 };
def('dogbed', 'Dog bed', 'floor', [-0.6, 0, 1.25], 0.25, g => {
  srand(1201); const { a, b } = DOGBED;
  const path = th => { const P = [a * Math.cos(th), 0, b * Math.sin(th)], N = vnorm([Math.cos(th) / a, 0, Math.sin(th) / b]); return { P, N }; };
  const prof = th => { const f = Math.pow(Math.max(0, Math.sin(th)), 2), bulge = 1 + 0.08 * Math.abs(Math.sin(th * 6)); return { rt: DOGBED.rt * (1 - 0.25 * f) * bulge, rv: (0.13 - 0.06 * f) * bulge }; };
  const slate = [0.20, 0.27, 0.34], cream = [0.80, 0.72, 0.56];
  g.surface(72, 18, (u, v) => { const th = u * TAU, ph = v * TAU, { P, N } = path(th), { rt, rv } = prof(th), yc = rv + 0.025;
    return [P[0] + N[0] * Math.cos(ph) * rt, yc + Math.sin(ph) * rv, P[2] + N[2] * Math.cos(ph) * rt]; }, slate, M.DOGFAB, { exact: true, uv: (u, v) => [u * 9, v * 2] });
  for (const [tag, off] of [['top', 0], ['bot', 1]]) g.surface(72, 6, (u, v) => { const th = u * TAU, ph = v * TAU, { P, N } = path(th), { rt, rv } = prof(th), yc = rv + 0.025;
    const c = off ? [P[0] + N[0] * rt * 0.96, 0.05, P[2] + N[2] * rt * 0.96] : [P[0], yc + rv, P[2]], r = 0.011;
    const n2 = off ? N : [0, 1, 0], side = off ? [0, 1, 0] : N;
    return [c[0] + (n2[0] * Math.cos(ph) + side[0] * Math.sin(ph)) * r, c[1] + (n2[1] * Math.cos(ph) + side[1] * Math.sin(ph)) * r, c[2] + (n2[2] * Math.cos(ph) + side[2] * Math.sin(ph)) * r]; }, cream, M.SHEET, { exact: true });
  g.surface(40, 4, (u, v) => { const th = u * TAU, r = v; return [Math.cos(th) * (a + 0.08) * r, 0.022, Math.sin(th) * (b + 0.08) * r]; }, slate.map(c => c * 0.8), M.DOGFAB, { flip: true, exact: true });
  // paw print on the front
  const { P, N } = path(PI / 2), { rt, rv } = prof(PI / 2), fc = [P[0] + N[0] * rt * 1.01, rv + 0.025, P[2] + N[2] * rt * 1.01];
  g.ell(fc[0], fc[1] - 0.012, fc[2] + 0.004, 0.034, 0.026, 0.006, cream, M.SHEET, 12, { exact: true });
  for (const [dx, dy] of [[-0.036, 0.022], [-0.013, 0.038], [0.013, 0.038], [0.036, 0.022]]) g.ell(fc[0] + dx, fc[1] + dy, fc[2] + 0.002, 0.012, 0.014, 0.005, cream, M.SHEET, 10, { exact: true });
}, { solid: true, phys: { mass: 3, furn: true, soft: true, shapes: [SB(0, 0.012, 0, 1.12, 0.024, 1.0, 'soft'),
  ...Array.from({ length: 14 }, (_, k) => { const th = k / 14 * TAU, x = DOGBED.a * Math.cos(th), z = DOGBED.b * Math.sin(th), f = Math.pow(Math.max(0, Math.sin(th)), 2), h = 2 * (0.13 - 0.06 * f) + 0.03;
    return Object.assign(SB(x * 1.04, h / 2, z * 1.04, 0.24, h, 0.14, 'soft'), { ry: -Math.atan2(z / DOGBED.b, x / DOGBED.a) + PI / 2 }); })] } });
def('dogcushion', 'Dog cushion', 'floor', [-0.6, 0.024, 1.25], 0.25, g => {
  srand(1202); const rx = 0.35, rz = 0.29, col = [0.78, 0.68, 0.52];
  const top = (u, v) => { const th = u * TAU, r = v, se = 0.55, cx = Math.sign(Math.cos(th)) * Math.pow(Math.abs(Math.cos(th)), se), cz = Math.sign(Math.sin(th)) * Math.pow(Math.abs(Math.sin(th)), se);
    const h = 0.11 * Math.sqrt(Math.max(0, 1 - Math.pow(r, 5))) * (1 + 0.16 * Math.cos(4 * th) * r * (1 - r) * 4) * (1 - 0.35 * Math.exp(-r * r * 30)) + 0.006;
    return [cx * rx * r, h, cz * rz * r]; };
  g.surface(48, 16, top, col, M.CUSHION, { exact: true, flip: true, uv: (u, v) => [u * 6, v * 2] });
  g.surface(48, 4, (u, v) => { const p = top(u, 1); return [p[0] * v, 0.004, p[2] * v]; }, col.map(c => c * 0.8), M.CUSHION, { exact: true });
  g.ell(0, 0.075, 0, 0.018, 0.01, 0.018, col.map(c => c * 0.8), M.CUSHION, 10, { exact: true });
}, { small: true, phys: { mass: 0.8, soft: true, squash: 0.3, shapes: [SB(0, 0.055, 0, 0.6, 0.11, 0.5, 'soft')] } });
def('bone', 'Bone toy', 'floor', [-0.35, 0.16, 1.43], -0.5, g => {
  srand(1203); const c = [0.60, 0.23, 0.13], y = 0.05;
  g.ell(0, y, 0, 0.11, 0.045, 0.05, c, M.FELT, 16, { exact: true });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.ell(sx * 0.11, y, sz * 0.042, 0.052, 0.047, 0.052, c, M.FELT, 14, { exact: true });
  for (let i = 0; i < 44; i++) { const t = i / 44 * TAU, ct = Math.cos(t), st = Math.sin(t), r = 0.95 + 0.25 * Math.pow(Math.abs(ct), 8);
    const x = Math.sign(ct) * Math.pow(Math.abs(ct), 0.5) * 0.165, z = st * (0.09 - 0.035 * Math.pow(Math.max(0, 1 - Math.abs(ct)), 3) * (Math.abs(ct) < 0.6 ? 1 : 0)) * r;
    if (i % 2 === 0) g.ell(x, y + 0.046, z * 0.9, 0.007, 0.0025, 0.004, [0.9, 0.84, 0.72], M.SHEET, 6, { exact: true, ry: -t }); }
}, { small: true, phys: { mass: 0.15, soft: true, squash: 0.25, shapes: [SB(0, 0.05, 0, 0.32, 0.095, 0.2, 'soft')] } });

// ---- hanging lantern on a chain, and a toy-plane mobile by the window ----
def('hanglantern', 'Hanging lantern', 'floor', [HANG.lantern[0], HANG.lantern[1] - 0.65 - 0.33, HANG.lantern[2]], 0, g => OBJ_DEFS.find(d => d.name === 'lantern').build(g),
  { small: true, abs: true, lamp: [0, 0.11, 0], hangOpt: { anchor: HANG.lantern, pivot: [0, 0.33, 0], len: 0.65, chain: true }, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
def('mobile', 'Plane mobile', 'floor', [HANG.mobile[0], HANG.mobile[1] - 1.25 - 0.1, HANG.mobile[2]], 0.6, g => {
  srand(55); const k = 1.5; const B2 = (x, y, z, w, h, d, c) => g.box(x * k, y * k, z * k, w * k, h * k, d * k, c, M.WOOD);
  B2(0, 0.045, 0, 0.24, 0.045, 0.045, [0.70, 0.30, 0.15]); B2(0.02, 0.07, 0, 0.07, 0.012, 0.3, [0.80, 0.62, 0.32]);
  B2(-0.11, 0.09, 0, 0.04, 0.05, 0.012, [0.80, 0.62, 0.32]); B2(-0.11, 0.07, 0, 0.035, 0.01, 0.1, [0.80, 0.62, 0.32]);
  B2(0.125, 0.045, 0, 0.01, 0.1, 0.012, C.woodD);
}, { small: true, abs: true, hangOpt: { anchor: HANG.mobile, pivot: [0, 0.1, 0], len: 1.25, string: true }, phys: { mass: 0.12, shapes: [SB(0, 0.07, 0, 0.36, 0.1, 0.45)] } });
for (const n of ['dogbed', 'dogcushion', 'bone']) OBJ_DEFS.find(d => d.name === n).abs = true;

// ---- physics for everything else (mass in kg; shapes default to the object's box) ----
const PHYS = {
  toyplane: { mass: 0.2 }, jar1: { mass: 0.3, shapes: [SC(0, 0, 0, 0.045, 0.135)] }, jar2: { mass: 0.35, shapes: [SC(0, 0, 0, 0.05, 0.13)] },
  ivy: { mass: 0.9, shapes: [SC(0, 0, 0, 0.1, 0.13)] }, shelfbox: { mass: 0.5 }, bookstack: { mass: 1.1 },
  openbook: { mass: 0.5 }, deskbooks: { mass: 1.2 }, sillbooks: { mass: 0.8 }, chestbooks: { mass: 0.8 },
  lantern: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] },
  chair: { mass: 6, furn: true, shapes: [SB(0, 0.442, 0, 0.44, 0.036, 0.42), SB(0, 0.72, 0.205, 0.44, 0.56, 0.05), ...[[-1, -1], [1, -1]].map(([a, b]) => SB(a * 0.19, 0.21, b * 0.19, 0.04, 0.42, 0.04)), ...[[-1, 1], [1, 1]].map(([a, b]) => SB(a * 0.19, 0.21, b * 0.19, 0.045, 0.42, 0.045))] },
  stool: { mass: 3, shapes: [SB(0, 0.44, 0, 0.32, 0.04, 0.3), SB(0, 0.21, 0, 0.26, 0.42, 0.24)] },
  roundstool: { mass: 3, shapes: [SC(0, 0.42, 0, 0.17, 0.045), SC(0, 0, 0, 0.12, 0.42)] },
  sillplant: { mass: 0.7, shapes: [SC(0, 0, 0, 0.085, 0.1)] }, shelfplant: { mass: 0.7, shapes: [SC(0, 0, 0, 0.08, 0.095)] },
  shelfjar: { mass: 0.3, shapes: [SC(0, 0, 0, 0.045, 0.14)] }, shelfbook: { mass: 0.3 },
  basket1: { mass: 1.2, shapes: [SC(0, 0, 0, 0.2, 0.38)] }, basket2: { mass: 0.8, shapes: [SC(0, 0, 0, 0.19, 0.215)] }, basket3: { mass: 0.8, shapes: [SC(0, 0, 0, 0.18, 0.195)] },
  basket4: { mass: 1.5, shapes: [SC(0, 0, 0, 0.23, 0.36)] }, topbox: { mass: 1.5 }, suitcase: { mass: 3 },
  truck: { mass: 0.4, slick: true }, boat: { mass: 0.25, shapes: [SB(0, 0.05, 0, 0.32, 0.1, 0.12), SB(0.02, 0.22, 0, 0.2, 0.28, 0.02)] }, boots: { mass: 1.4 },
  crate: { mass: 35, furn: true }
};
for (const d of OBJ_DEFS) { if (!d.phys && PHYS[d.name]) d.phys = PHYS[d.name]; }
