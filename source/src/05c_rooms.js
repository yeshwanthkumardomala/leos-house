// ---------- furnishing every room (world coordinates; real sizes) ----------
// Front of each piece is local +z. Against the north wall ry=0, south wall ry=PI, west wall ry=PI/2, east wall ry=-PI/2.
const NW = 0, SW_ = PI, WW = PI / 2, EW = -PI / 2;
const F = (name, label, pos, ry, build, opt = {}) => def(name, label, 'floor', pos, ry, build, Object.assign({ world: true }, opt));
const at = (base, ry, lx, ly, lz) => { const r = rotY(lx, lz, ry); return [base[0] + r[0], base[1] + ly, base[2] + r[1]]; };
const WD = { L: [0.56, 0.35, 0.18], M: [0.46, 0.27, 0.13], D: [0.32, 0.18, 0.09], R: [0.50, 0.24, 0.11] };
const GREEN = [0.30, 0.40, 0.26], RED = [0.58, 0.20, 0.13], CREAM = [0.84, 0.78, 0.64], OCHRE = [0.70, 0.50, 0.20], BRASS = [0.62, 0.45, 0.18], COPPER = [0.62, 0.32, 0.16], STEEL = [0.5, 0.5, 0.48];

// ---- builders ----
function legsBox(g, W, D, H, t, col, inset = 0.04) { for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * (W / 2 - inset - t / 2), H / 2, sz * (D / 2 - inset - t / 2), t, H, t, col, M.WOOD, { g: 1, r: 0.012 }); }
function tableG(g, W, D, H, col = WD.L, legCol = WD.M) {
  g.box(0, H - 0.025, 0, W, 0.05, D, col, M.WOOD, { g: W > D ? 0 : 2, r: 0.015 });
  legsBox(g, W, D, H - 0.05, 0.07, legCol, 0.06);
  for (const s of [-1, 1]) { g.box(0, H - 0.1, s * (D / 2 - 0.08), W - 0.2, 0.08, 0.025, legCol, M.WOOD, { g: 0 }); g.box(s * (W / 2 - 0.08), H - 0.1, 0, 0.025, 0.08, D - 0.2, legCol, M.WOOD, { g: 2 }); }
}
const tableSh = (W, D, H) => [SB(0, H - 0.025, 0, W, 0.05, D), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => SB(a * (W / 2 - 0.095), (H - 0.05) / 2, b * (D / 2 - 0.095), 0.07, H - 0.05, 0.07))];
function chairG(g, col = WD.M, seatCol = null) {
  const s = 0.21, sh = 0.46;
  g.box(0, sh - 0.018, 0, 0.44, 0.036, 0.42, col.map(c => c * 1.15), M.WOOD, { g: 0, r: 0.012 });
  if (seatCol) g.box(0, sh + 0.02, 0, 0.4, 0.04, 0.38, seatCol, M.CUSHION, { r: 0.015 });
  for (const sx of [-1, 1]) {
    g.box(sx * s * 0.92, (sh - 0.036) / 2, -s * 0.9, 0.04, sh - 0.036, 0.04, col, M.WOOD, { g: 1 });
    g.box(sx * s * 0.92, 0.5, s * 0.92, 0.045, 1.0, 0.045, col, M.WOOD, { g: 1, rx: -0.06 });
    g.box(sx * s * 0.92, 0.16, 0, 0.025, 0.025, 0.36, col, M.WOOD, { g: 2 });
  }
  g.box(0, 0.93, s * 0.95 + 0.03, 0.44, 0.1, 0.035, col.map(c => c * 1.15), M.WOOD, { g: 0, rx: -0.06 });
  for (const x of [-0.1, 0, 0.1]) g.box(x, 0.72, s * 0.94 + 0.02, 0.05, 0.32, 0.02, col.map(c => c * 1.1), M.WOOD, { g: 1, rx: -0.06 });
}
const chairSh = () => [SB(0, 0.44, 0, 0.44, 0.04, 0.42), SB(0, 0.72, 0.2, 0.44, 0.56, 0.05), SB(-0.19, 0.21, -0.19, 0.04, 0.42, 0.04), SB(0.19, 0.21, -0.19, 0.04, 0.42, 0.04), SB(-0.19, 0.21, 0.19, 0.045, 0.42, 0.045), SB(0.19, 0.21, 0.19, 0.045, 0.42, 0.045)];
function stoolG(g, r = 0.17, h = 0.46) { g.cyl(0, h - 0.04, 0, r, 0.045, 16, WD.L, M.WOOD); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.box(Math.cos(a) * r * 0.6, (h - 0.04) / 2, Math.sin(a) * r * 0.6, 0.035, h - 0.04, 0.035, WD.M, M.WOOD, { g: 1, ry: -a, rz: 0.09 }); } }
function cabinetG(g, W, D, H, col = WD.M, doors = 2, drawers = 0, top = null) {
  g.box(0, H / 2 + 0.04, 0, W, H - 0.08, D, col, M.PLANK, { g: 1, r: 0.012 });
  g.box(0, 0.04, 0.005, W - 0.04, 0.08, D - 0.03, WD.D, M.WOOD, { g: 0 });
  g.box(0, H + 0.0, 0.01, W + 0.04, 0.035, D + 0.03, top || col.map(c => c * 1.15), M.WOOD, { g: 0, r: 0.012 });
  const dh = (H - 0.12 - drawers * 0.16) , y0 = 0.1;
  for (let i = 0; i < doors; i++) { const w = (W - 0.06) / doors, x = -W / 2 + 0.03 + w * (i + 0.5);
    g.box(x, y0 + dh / 2, D / 2 + 0.008, w - 0.025, dh - 0.02, 0.018, col.map(c => c * 1.1), M.PLANK, { g: 1, r: 0.006 });
    g.ell(x + (i % 2 ? -1 : 1) * (w / 2 - 0.06), y0 + dh * 0.55, D / 2 + 0.025, 0.014, 0.014, 0.012, C.metal, M.METAL, 8, { exact: true }); }
  for (let i = 0; i < drawers; i++) { const y = y0 + dh + 0.08 + i * 0.16; g.box(0, y, D / 2 + 0.008, W - 0.08, 0.13, 0.018, col.map(c => c * 1.1), M.WOOD, { g: 0, r: 0.006 }); g.box(0, y, D / 2 + 0.024, 0.12, 0.022, 0.016, C.metal, M.METAL, { r: 0.006 }); }
}
function shelfG(g, W, D, H, ys, col = WD.M, back = true) {
  for (const s of [-1, 1]) g.box(s * (W / 2 - 0.02), H / 2, 0, 0.04, H, D, col, M.WOOD, { g: 1, r: 0.01 });
  for (const y of ys) g.box(0, y + 0.012, 0, W - 0.06, 0.025, D - 0.01, col.map(c => c * 1.15), M.WOOD, { g: 0, r: 0.006 });
  g.box(0, H - 0.02, 0.005, W + 0.04, 0.04, D + 0.03, col, M.WOOD, { g: 0, r: 0.01 });
  if (back) g.box(0, H / 2, -D / 2 + 0.01, W - 0.04, H - 0.02, 0.02, col.map(c => c * 0.75), M.PLANK, { g: 1 });
}
const shelfSh = (W, D, H, ys) => [SB(-W / 2 + 0.02, H / 2, 0, 0.04, H, D), SB(W / 2 - 0.02, H / 2, 0, 0.04, H, D), SB(0, H / 2, -D / 2 + 0.01, W, H, 0.02), ...ys.map(y => SB(0, y + 0.012, 0, W - 0.06, 0.025, D)), SB(0, H - 0.02, 0, W + 0.04, 0.04, D + 0.03)];
function bedG(g, W, L, col = WD.R, sheet = CREAM, throwCol = RED, pillowCol = GREEN, carved = false) {
  const hz = W / 2, hl = L / 2;
  for (const s of [-1, 1]) {
    g.box(s * (hz - 0.045), carved ? 0.6 : 0.5, -hl + 0.045, 0.09, carved ? 1.2 : 1.0, 0.09, col, M.WOOD, { g: 1 }); knob(g, s * (hz - 0.045), carved ? 1.24 : 1.04, -hl + 0.045, 0.06, col);
    g.box(s * (hz - 0.045), 0.38, hl - 0.045, 0.09, 0.76, 0.09, col, M.WOOD, { g: 1 }); knob(g, s * (hz - 0.045), 0.8, hl - 0.045, 0.055, col);
    g.box(s * (hz - 0.02), 0.34, 0, 0.05, 0.16, L - 0.1, col, M.WOOD, { g: 2 });
  }
  g.box(0, carved ? 0.75 : 0.66, -hl + 0.04, W - 0.1, carved ? 0.75 : 0.56, 0.05, col, M.PLANK, { g: 1 });
  if (carved) { g.ell(0, 1.12, -hl + 0.04, W * 0.42, 0.14, 0.03, col, M.WOOD, 16); g.box(0, 0.95, -hl + 0.07, 0.3, 0.2, 0.02, col.map(c => c * 0.8), M.WOOD); }
  g.box(0, 0.48, hl - 0.04, W - 0.1, 0.38, 0.045, col, M.PLANK, { g: 1 });
  g.box(0, 0.5, 0, W - 0.1, 0.2, L - 0.12, sheet, M.SHEET, { r: 0.04 });
  g.box(0, 0.615, 0.22 * L, W - 0.04, 0.05, L * 0.55, throwCol, M.RUG, { r: 0.02, uvs: 0.7 });
  g.box(0, 0.6, -0.02 * L, W - 0.06, 0.035, L * 0.3, sheet.map(c => c * 1.04), M.SHEET, { r: 0.015 });
  const np = W > 1.3 ? 2 : 1;
  for (let i = 0; i < np; i++) { const x = np === 1 ? 0 : (i - 0.5) * W * 0.48; g.push(x, 0.66, -hl + 0.28); g.ell(0, 0, 0, W / np * 0.4, 0.07, 0.17, [0.92, 0.88, 0.8], M.SHEET, 14, { lumpy: 0.05 }); g.pop();
    g.push(x, 0.72, -hl + 0.42, 0, -0.45, 0); g.ell(0, 0, 0, W / np * 0.28, 0.13, 0.05, pillowCol, M.CUSHION, 12); g.pop(); }
}
const bedSh = (W, L) => [SB(0, 0.47, 0, W, 0.28, L), SB(0, 0.6, -L / 2 + 0.045, W, 1.2, 0.09), SB(0, 0.4, L / 2 - 0.045, W, 0.8, 0.09)];
function lanternG(g, glow = true) {
  g.cyl(0, 0, 0, 0.075, 0.03, 14, C.metal, M.METAL); g.cyl(0, 0.03, 0, 0.065, 0.02, 14, C.brass, M.METAL);
  g.cyl(0, 0.05, 0, 0.055, 0.16, 14, [1.0, 0.72, 0.35], glow ? M.GLOW : M.METAL, { r2: 0.05 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.box(Math.cos(a) * 0.062, 0.13, Math.sin(a) * 0.062, 0.008, 0.18, 0.008, C.metal, M.METAL); }
  g.cyl(0, 0.21, 0, 0.07, 0.03, 14, C.metal, M.METAL, { r2: 0.04 }); g.cyl(0, 0.24, 0, 0.02, 0.03, 8, C.metal, M.METAL);
  for (let i = 0; i < 10; i++) { const a = i / 9 * PI; g.box(Math.cos(a) * 0.06, 0.27 + Math.sin(a) * 0.06, 0, 0.012, 0.012, 0.008, C.metal, M.METAL, { rz: a }); }
  if (glow) g.ell(0, 0.105, 0, 0.012, 0.03, 0.012, [1.0, 0.75, 0.3], M.FLAME, 8);
}
function potG(g, r, h, col, mat = M.CLAY, neck = 0.55, lid = false) {
  g.surface(20, 12, (u, v) => { const a = u * TAU, rad = r * (neck + (1 - neck) * Math.sin(Math.min(1, v * 1.08) * 2.75) + (v > 0.92 ? 0.08 : 0)); return [Math.cos(a) * rad, v * h, Math.sin(a) * rad]; }, col, mat, { exact: true, flip: true, uv: (u, v) => [u * 4, v * 2] });
  g.cyl(0, 0, 0, r * neck * 0.95, 0.01, 14, col, mat, { exact: true });
  if (lid) { g.cyl(0, h, 0, r * neck * 1.1, 0.03, 14, col.map(c => c * 0.9), mat, { exact: true }); g.ell(0, h + 0.04, 0, r * 0.15, r * 0.12, r * 0.15, col, mat, 8, { exact: true }); }
}
function jarG(g, r, h, fill) {
  g.cyl(0, 0, 0, r, h * 0.85, 12, fill, M.FELT, { exact: true });
  g.cyl(0, h * 0.82, 0, r * 1.03, h * 0.18, 12, [0.78, 0.82, 0.8], M.SHEET, { exact: true, caps: false });
  g.cyl(0, h, 0, r * 0.95, 0.025, 12, WD.D, M.WOOD, { exact: true });
}
function basketG(g, r, h, fill) {
  g.cyl(0, 0, 0, r * 0.85, h, 18, C.wick, M.WICKER, { r2: r, caps: false, exact: true }); g.cyl(0, 0, 0, r * 0.85, 0.01, 18, C.wick, M.WICKER, { exact: true });
  g.cyl(0, h - 0.01, 0, r * 1.02, 0.025, 18, C.wick.map(c => c * 0.85), M.WICKER, { exact: true });
  if (fill) { srand(Math.round(r * 1000)); for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = rnd() * r * 0.65; g.ell(Math.cos(a) * d, h - 0.03 + rnd() * 0.04, Math.sin(a) * d, r * 0.22, r * 0.18, r * 0.22, fill.map(c => c * (0.85 + rnd() * 0.3)), M.CLAY, 8, { exact: true }); } }
}
function sackG(g, w, h, col = [0.72, 0.6, 0.42]) {
  g.surface(18, 10, (u, v) => { const a = u * TAU, bulge = Math.sin(Math.min(1, v * 1.1) * 2.8); return [Math.cos(a) * w * (0.55 + 0.45 * bulge), v * h, Math.sin(a) * w * 0.8 * (0.55 + 0.45 * bulge)]; }, col, M.WICKER, { exact: true, flip: true, uv: (u, v) => [u * 3, v * 3] });
  g.ell(0, h * 0.98, 0, w * 0.55, 0.05, w * 0.45, [0.92, 0.9, 0.85], M.SHEET, 10, { exact: true });
}
function rugFlat(g, W, L) {
  const y = 0.008;
  g.quad([-W / 2, y, -L / 2], [W / 2, y, -L / 2], [W / 2, y, L / 2], [-W / 2, y, L / 2], [1, 1, 1], M.RUG, [[0, 0], [1.15, 0], [1.15, 1.6], [0, 1.6]], [0, 1, 0]);
  g.box(0, y / 2, 0, W, y, L, [0.45, 0.30, 0.18], M.PAINT, { skip: { py: 1 }, sharp: true });
  srand(Math.round(W * 100)); for (const s of [-1, 1]) for (let i = 0; i < Math.round(W * 30); i++) { const x = -W / 2 + 0.02 + i * (W - 0.04) / (Math.round(W * 30) - 1); g.box(x, 0.004, s * (L / 2 + 0.035), 0.008, 0.006, 0.07, [0.80, 0.72, 0.56], M.PAINT, { ry: rr(-0.2, 0.2), sharp: true }); }
}
function frameG(g, W, H, mat, col = WD.D) { g.box(0, 0, 0.015, W, H, 0.03, col, M.WOOD, { r: 0.006 }); g.quad([-W / 2 + 0.045, -H / 2 + 0.045, 0.031], [W / 2 - 0.045, -H / 2 + 0.045, 0.031], [W / 2 - 0.045, H / 2 - 0.045, 0.031], [-W / 2 + 0.045, H / 2 - 0.045, 0.031], [1, 1, 1], mat, [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 0, 1]); }
function cushionG(g, w, h, d, col) { g.ell(0, h / 2, 0, w / 2, h / 2, d / 2, col, M.CUSHION, 14, { exact: true }); g.ell(0, h * 0.55, 0, w * 0.06, h * 0.08, d * 0.06, col.map(c => c * 0.8), M.CUSHION, 6, { exact: true }); }
function sofaG(g, W, D, col, frame = WD.R, arm = true) {
  g.box(0, 0.2, 0, W, 0.24, D, frame, M.WOOD, { r: 0.02 });
  g.box(0, 0.38, 0.06, W - (arm ? 0.24 : 0.04), 0.16, D - 0.14, col, M.CUSHION, { r: 0.05 });
  g.box(0, 0.62, -D / 2 + 0.11, W - (arm ? 0.24 : 0.04), 0.5, 0.2, col.map(c => c * 0.95), M.CUSHION, { r: 0.07, rx: -0.12 });
  g.box(0, 0.48, -D / 2 + 0.03, W, 0.75, 0.06, frame, M.WOOD, { g: 0, r: 0.015 });
  if (arm) for (const s of [-1, 1]) { g.box(s * (W / 2 - 0.06), 0.42, 0, 0.12, 0.42, D, frame, M.WOOD, { g: 2, r: 0.03 }); g.box(s * (W / 2 - 0.12), 0.5, 0.03, 0.06, 0.18, D - 0.1, col, M.CUSHION, { r: 0.03 }); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) g.box(s * (W / 2 - 0.06), 0.04, t * (D / 2 - 0.06), 0.06, 0.08, 0.06, WD.D, M.WOOD);
}
const sofaSh = (W, D) => [SB(0, 0.23, 0, W, 0.46, D), SB(0, 0.6, -D / 2 + 0.08, W, 0.8, 0.16), SB(-W / 2 + 0.06, 0.42, 0, 0.12, 0.42, D), SB(W / 2 - 0.06, 0.42, 0, 0.12, 0.42, D)];
const hangPic = (name, label, anchor, ry, W, H, mat, col) => {
  const pivot = [0, H / 2 + 0.02, 0.02], pos = vsub(anchor, [rotY(pivot[0], pivot[2], ry)[0], pivot[1], rotY(pivot[0], pivot[2], ry)[1]]);
  F(name, label, pos, ry, g => { frameG(g, W, H, mat, col); g.ell(0, H / 2 + 0.02, 0.005, 0.008, 0.008, 0.008, C.metal, M.METAL, 6, { exact: true }); },
    { small: true, phys: { mass: 1.2, shapes: [SB(0, 0, 0.015, W, H, 0.03)] }, hangOpt: { anchor, pivot } });
};

// ======================= GROUND FLOOR =======================
// ---- Kitchen (6 × 4 m), stone floor ----
{
  const Z = -HS + 0.15; // north wall face
  F('k_counterA', 'Counter', [-7.9, 0, Z + 0.32], NW, g => { cabinetG(g, 1.9, 0.62, 0.86, WD.M, 3, 0, [0.62, 0.56, 0.5]);
    g.box(0, 0.86, 0.01, 1.94, 0.05, 0.66, [0.6, 0.55, 0.48], M.STONE, { r: 0.01 });
    g.box(0, 0.83, 0.03, 0.6, 0.1, 0.42, [0.55, 0.5, 0.45], M.STONE, { r: 0.04, skip: { py: 1 } }); g.box(0, 0.795, 0.03, 0.52, 0.02, 0.34, [0.25, 0.3, 0.32], M.STONE);
    g.cyl(0, 0.89, -0.22, 0.015, 0.18, 8, BRASS, M.METAL); g.box(0, 1.06, -0.16, 0.025, 0.025, 0.14, BRASS, M.METAL); },
    { solid: true, phys: { mass: 70, furn: true, shapes: [SB(0, 0.445, 0, 1.94, 0.89, 0.66)] }, surfaces: [{ x0: -0.95, x1: 0.95, z0: -0.31, z1: 0.31, y: 0.885 }] });
  F('k_stove', 'Wood stove', [-6.2, 0, Z + 0.4], NW, g => {
    g.box(0, 0.38, 0, 1.2, 0.76, 0.8, [0.58, 0.42, 0.32], M.CLAY, { r: 0.04 });
    g.box(0, 0.78, 0, 1.24, 0.05, 0.84, [0.5, 0.46, 0.42], M.STONE, { r: 0.02 });
    for (const x of [-0.3, 0.3]) { g.box(x, 0.4, 0.4, 0.34, 0.26, 0.02, [0.08, 0.05, 0.04], M.DARK, { sharp: true }); g.ell(x, 0.37, 0.35, 0.11, 0.05, 0.04, [1.0, 0.45, 0.15], M.FLAME, 8); g.ell(x, 0.81, 0.05, 0.15, 0.015, 0.15, [0.12, 0.1, 0.09], M.METAL, 14); }
    g.surface(12, 6, (u, v) => { const w = lerp(0.65, 0.22, v), d = lerp(0.45, 0.18, v); const a = u * TAU; return [Math.cos(a) * w, 1.75 + v * 0.55, Math.sin(a) * d - 0.1]; }, [0.5, 0.42, 0.36], M.CLAY, { exact: true, flip: true });
    g.box(0, 2.6, -0.1, 0.36, 0.6, 0.32, [0.5, 0.42, 0.36], M.CLAY, { r: 0.02 });
  }, { solid: true, lamp: [0, 0.4, 0.3], lampK: 0.45, phys: { mass: 300, furn: true, shapes: [SB(0, 0.4, 0, 1.24, 0.8, 0.84)] }, surfaces: [{ x0: -0.6, x1: 0.6, z0: -0.4, z1: 0.4, y: 0.805 }] });
  F('k_counterB', 'Counter', [-4.65, 0, Z + 0.32], NW, g => { cabinetG(g, 1.5, 0.62, 0.86, WD.M, 2, 1, [0.62, 0.56, 0.5]); g.box(0, 0.86, 0.01, 1.54, 0.05, 0.66, [0.6, 0.55, 0.48], M.STONE, { r: 0.01 }); },
    { solid: true, phys: { mass: 55, furn: true, shapes: [SB(0, 0.445, 0, 1.54, 0.89, 0.66)] }, surfaces: [{ x0: -0.75, x1: 0.75, z0: -0.31, z1: 0.31, y: 0.885 }] });
  F('k_board', 'Chopping board', [-4.9, 0.885, Z + 0.35], 0.2, g => { g.box(0, 0.015, 0, 0.42, 0.03, 0.28, WD.L, M.WOOD, { r: 0.008 }); }, { small: true, phys: { mass: 0.6 } });
  F('k_mortar', 'Mortar and pestle', [-4.3, 0.885, Z + 0.3], 0, g => { g.cyl(0, 0, 0, 0.09, 0.09, 14, [0.42, 0.42, 0.42], M.STONE, { r2: 0.11, exact: true }); g.cyl(0, 0.07, 0, 0.022, 0.2, 8, [0.38, 0.38, 0.38], M.STONE, { rz: 0.4, exact: true }); }, { small: true, phys: { mass: 3, shapes: [SC(0, 0, 0, 0.1, 0.1)] } });
  // spice shelves on the south wall, between the two doors
  const shY = [0.55, 1.0, 1.45, 1.9];
  F('k_shelf', 'Spice shelves', [-5.8, 0, -GR - 0.08 - 0.17], SW_, g => shelfG(g, 2.2, 0.32, 2.2, [0.08, ...shY], WD.M),
    { solid: true, phys: { mass: 40, furn: true, shapes: shelfSh(2.2, 0.32, 2.2, [0.08, ...shY]) }, surfaces: shY.map(y => ({ x0: -1.05, x1: 1.05, z0: -0.15, z1: 0.15, y: y + 0.025 })) });
  const spice = [[0.7, 0.45, 0.12], [0.55, 0.15, 0.08], [0.75, 0.62, 0.2], [0.35, 0.4, 0.15], [0.6, 0.3, 0.1], [0.9, 0.85, 0.7], [0.4, 0.2, 0.1]];
  let n = 0;
  for (const [row, count] of [[1, 6], [2, 5]]) for (let i = 0; i < count; i++) { const x = -0.85 + i * 0.34; F('k_jar' + n, 'Spice jar', at([-5.8, 0, -GR - 0.25], SW_, x, shY[row] + 0.025, 0), 0, g => jarG(g, 0.055, 0.17, spice[(n + i) % spice.length]), { small: true, phys: { mass: 0.4, shapes: [SC(0, 0, 0, 0.06, 0.18)] } }); n++; }
  for (let i = 0; i < 3; i++) F('k_brass' + i, 'Brass pot', at([-5.8, 0, -GR - 0.25], SW_, -0.7 + i * 0.6, shY[3] + 0.025, 0), 0, g => potG(g, 0.12, 0.2, BRASS, M.METAL, 0.7, true), { small: true, phys: { mass: 1.2, shapes: [SC(0, 0, 0, 0.12, 0.24)] } });
  for (let i = 0; i < 3; i++) F('k_clay' + i, 'Clay pot', at([-5.8, 0, -GR - 0.25], SW_, -0.7 + i * 0.65, shY[0] + 0.025, 0), 0, g => potG(g, 0.14, 0.24, [0.55, 0.32, 0.2], M.CLAY, 0.6, i === 1), { small: true, phys: { mass: 1.5, shapes: [SC(0, 0, 0, 0.14, 0.26)] } });
  // work table with stools and a basket of vegetables
  F('k_table', 'Work table', [-5.9, 0, -6.95], NW, g => tableG(g, 1.3, 0.75, 0.82), { solid: true, phys: { mass: 25, furn: true, shapes: tableSh(1.3, 0.75, 0.82) }, surfaces: [{ x0: -0.65, x1: 0.65, z0: -0.37, z1: 0.37, y: 0.82 }] });
  F('k_veg', 'Vegetable basket', [-6.2, 0.82, -6.95], 0, g => basketG(g, 0.18, 0.13, [0.75, 0.18, 0.1]), { small: true, phys: { mass: 1.5, shapes: [SC(0, 0, 0, 0.18, 0.14)] } });
  for (let i = 0; i < 2; i++) F('k_stool' + i, 'Stool', [-6.4 + i * 1.0, 0, -6.2], 0, g => stoolG(g), { phys: { mass: 3, shapes: [SC(0, 0.42, 0, 0.17, 0.045), SC(0, 0, 0, 0.12, 0.42)] } });
  F('k_water1', 'Water pot', [-8.5, 0, -6.0], 0, g => potG(g, 0.22, 0.5, [0.5, 0.3, 0.2], M.CLAY, 0.5, true), { small: true, phys: { mass: 12, shapes: [SC(0, 0, 0, 0.22, 0.52)] } });
  F('k_water2', 'Water pot', [-8.45, 0, -5.45], 0, g => potG(g, 0.18, 0.42, COPPER, M.METAL, 0.5), { small: true, phys: { mass: 8, shapes: [SC(0, 0, 0, 0.18, 0.44)] } });
  // pan rail with hanging pans (each pan swings on its hook)
  F('k_rail', 'Pan rail', [-3.08 - 0.03, 1.6, -8.2], EW, g => { g.box(0, 0, 0.02, 1.3, 0.05, 0.04, WD.D, M.WOOD, { r: 0.01 }); for (const x of [-0.45, 0, 0.45]) g.cyl(x, -0.03, 0.04, 0.006, 0.07, 6, C.metal, M.METAL); },
    { phys: { mass: 0, shapes: [SB(0, 0, 0.02, 1.3, 0.05, 0.04)] }, solid: false, small: true, static: true });
  [-0.45, 0, 0.45].forEach((x, i) => { const anchor = [-3.08 - 0.08, 1.56, -8.2 - x];
    F('k_pan' + i, i === 1 ? 'Ladle' : 'Pan', [anchor[0], anchor[1] - 0.04, anchor[2]], EW, g => {
      if (i === 1) { g.box(0, -0.18, 0, 0.02, 0.36, 0.008, STEEL, M.METAL); g.ell(0, -0.38, 0.03, 0.05, 0.03, 0.045, STEEL, M.METAL, 10); }
      else { g.box(0, -0.13, 0, 0.03, 0.22, 0.012, WD.D, M.WOOD); g.cyl(0, -0.38, 0.03, 0.13 - i * 0.01, 0.05, 18, i ? COPPER : [0.2, 0.19, 0.18], M.METAL, { rx: PI / 2, exact: true }); }
    }, { small: true, phys: { mass: 0.8, shapes: [SB(0, -0.3, 0.02, 0.24, 0.36, 0.05)] }, hangOpt: { anchor, pivot: [0, 0, 0] } }); });
  // garlic and chillies hanging by the pantry door
  [['k_garlic', 'Garlic string', [0.95, 0.92, 0.85]], ['k_chilli', 'Chilli string', [0.7, 0.12, 0.06]]].forEach(([nm, lb, col], i) => {
    const anchor = [-8.82 + 0.03, 1.9, -5.7 - i * 0.35];
    F(nm, lb, [anchor[0] + 0.03, anchor[1], anchor[2]], WW, g => { g.cyl(0, -0.55, 0.03, 0.006, 0.55, 6, [0.7, 0.6, 0.4], M.STRAW); srand(30 + i);
      for (let k = 0; k < 10; k++) { const y = -0.08 - k * 0.05; if (i) g.ell(rr(-0.03, 0.03), y, 0.04, 0.015, 0.05, 0.015, col, M.FELT, 6, { exact: true, rz: rr(-0.5, 0.5) }); else g.ell(rr(-0.03, 0.03), y, 0.04, 0.035, 0.032, 0.035, col, M.SHEET, 8, { exact: true }); } },
      { small: true, phys: { mass: 0.3, shapes: [SB(0, -0.3, 0.04, 0.1, 0.55, 0.08)] }, hangOpt: { anchor, pivot: [0, 0, 0.03] } }); });
}

// ---- Pantry (4 × 2.5 m) ----
{
  const zw = -2.5 - 0.08, shY = [0.08, 0.5, 0.95, 1.4, 1.85];
  for (const [k, x] of [[0, -7.9], [1, -6.2]]) {
    F('p_shelf' + k, 'Pantry shelves', [x, 0, zw - 0.2], SW_, g => shelfG(g, 1.5, 0.4, 2.2, shY, WD.M), { solid: true, phys: { mass: 40, furn: true, shapes: shelfSh(1.5, 0.4, 2.2, shY) }, surfaces: shY.slice(1).map(y => ({ x0: -0.7, x1: 0.7, z0: -0.18, z1: 0.18, y: y + 0.025 })) });
    for (let i = 0; i < 4; i++) F(`p_jar${k}_${i}`, 'Jar', at([x, 0, zw - 0.2], SW_, -0.5 + i * 0.33, shY[2] + 0.025, 0), 0, g => jarG(g, 0.07, 0.24, [[0.85, 0.8, 0.6], [0.7, 0.55, 0.2], [0.5, 0.2, 0.1], [0.6, 0.6, 0.3]][i]), { small: true, phys: { mass: 0.8, shapes: [SC(0, 0, 0, 0.075, 0.25)] } });
    for (let i = 0; i < 3; i++) F(`p_pot${k}_${i}`, i === 1 ? 'Brass pot' : 'Clay pot', at([x, 0, zw - 0.2], SW_, -0.45 + i * 0.45, shY[1] + 0.025, 0), 0, g => potG(g, 0.13, 0.26, i === 1 ? BRASS : [0.56, 0.32, 0.2], i === 1 ? M.METAL : M.CLAY, 0.6, true), { small: true, phys: { mass: 1.6, shapes: [SC(0, 0, 0, 0.13, 0.29)] } });
    F(`p_basket${k}`, 'Basket', at([x, 0, zw - 0.2], SW_, 0, shY[3] + 0.025, 0), 0, g => basketG(g, 0.2, 0.18), { small: true, phys: { mass: 0.8, shapes: [SC(0, 0, 0, 0.2, 0.19)] } });
  }
  F('p_rice1', 'Rice sack', [-7.9, 0, -3.6], 0.2, g => sackG(g, 0.25, 0.7), { small: true, phys: { mass: 25, soft: true, shapes: [SC(0, 0, 0, 0.24, 0.7)] } });
  F('p_rice2', 'Rice sack', [-7.35, 0, -3.45], -0.3, g => sackG(g, 0.23, 0.62, [0.68, 0.56, 0.38]), { small: true, phys: { mass: 22, soft: true, shapes: [SC(0, 0, 0, 0.22, 0.62)] } });
  F('p_potato', 'Potato basket', [-6.6, 0, -3.5], 0, g => basketG(g, 0.24, 0.26, [0.62, 0.46, 0.26]), { small: true, phys: { mass: 6, shapes: [SC(0, 0, 0, 0.24, 0.27)] } });
  F('p_onion', 'Onion basket', [-6.0, 0, -3.65], 0, g => basketG(g, 0.22, 0.24, [0.55, 0.22, 0.28]), { small: true, phys: { mass: 5, shapes: [SC(0, 0, 0, 0.22, 0.25)] } });
}

// ---- Dining room (6 × 4 m) ----
{
  F('d_table', 'Dining table', [0, 0, -7.0], NW, g => tableG(g, 2.0, 0.95, 0.76, WD.L, WD.M), { solid: true, phys: { mass: 45, furn: true, shapes: tableSh(2.0, 0.95, 0.76) }, surfaces: [{ x0: -1.0, x1: 1.0, z0: -0.47, z1: 0.47, y: 0.76 }] });
  F('d_runner', 'Table runner', [0, 0.76, -7.0], 0, g => { g.box(0, 0.003, 0, 1.6, 0.006, 0.34, [0.82, 0.76, 0.62], M.RUG, { sharp: true, uvs: 0.6 }); }, { small: true, phys: { mass: 0.3 } });
  [[-0.55, -0.72, 0], [0.55, -0.72, 0], [-0.55, 0.72, PI], [0.55, 0.72, PI], [-1.28, 0, -PI / 2 + PI], [1.28, 0, PI / 2 + PI]].forEach(([x, z, r], i) =>
    F('d_chair' + i, 'Chair', [x, 0, -7.0 + z], r + PI, g => chairG(g, WD.M, i % 2 ? GREEN : RED), { phys: { mass: 6, shapes: chairSh() } }));
  F('d_bowl', 'Fruit bowl', [0.2, 0.766, -7.0], 0, g => { g.cyl(0, 0, 0, 0.1, 0.08, 16, BRASS, M.METAL, { r2: 0.17, exact: true }); srand(4); for (let i = 0; i < 6; i++) { const a = i; g.ell(Math.cos(a) * 0.08, 0.09, Math.sin(a) * 0.08, 0.045, 0.045, 0.045, i % 2 ? [0.85, 0.55, 0.1] : [0.6, 0.15, 0.1], M.CLAY, 8, { exact: true }); } }, { small: true, phys: { mass: 1.4, shapes: [SC(0, 0, 0, 0.17, 0.12)] } });
  F('d_vase', 'Flower vase', [-0.4, 0.766, -7.0], 0, g => { potG(g, 0.07, 0.22, [0.85, 0.8, 0.7], M.CLAY, 0.45); srand(8); for (let i = 0; i < 9; i++) { const a = i * 0.7; g.cyl(0, 0.2, 0, 0.004, 0.22, 4, [0.3, 0.45, 0.2], M.LEAF, { rz: Math.cos(a) * 0.3, rx: Math.sin(a) * 0.3 }); g.ell(Math.sin(Math.cos(a) * 0.3) * 0.22, 0.41, -Math.sin(Math.sin(a) * 0.3) * 0.22, 0.03, 0.02, 0.03, [0.95, 0.92, 0.85], M.SHEET, 6, { exact: true }); } }, { small: true, phys: { mass: 0.8, shapes: [SC(0, 0, 0, 0.07, 0.24)] } });
  F('d_hutch', 'Crockery hutch', [-3 + 0.08 + 0.25, 0, -8.15], WW, g => { cabinetG(g, 1.2, 0.48, 0.9, WD.R, 2, 1); shelfG(g, 1.1, 0.3, 1.1, [0.3, 0.65], WD.R); g.push(0, 0.9, -0.08); shelfG(g, 1.1, 0.3, 1.1, [0.3, 0.65], WD.R); g.pop();
    for (const y of [1.22, 1.57]) for (let i = 0; i < 4; i++) g.cyl(-0.4 + i * 0.27, y, -0.12, 0.1, 0.012, 14, [0.88, 0.86, 0.8], M.SHEET, { rx: -1.3, exact: true }); },
    { solid: true, phys: { mass: 60, furn: true, shapes: [SB(0, 1.0, -0.02, 1.2, 2.0, 0.5)] }, surfaces: [{ x0: -0.6, x1: 0.6, z0: -0.24, z1: 0.24, y: 0.9 }] });
  F('d_sideboard', 'Sideboard', [-1.75, 0, -HS + 0.15 + 0.23], NW, g => cabinetG(g, 1.2, 0.45, 0.85, WD.M, 2, 1), { solid: true, phys: { mass: 35, furn: true, shapes: [SB(0, 0.43, 0, 1.24, 0.87, 0.48)] }, surfaces: [{ x0: -0.6, x1: 0.6, z0: -0.22, z1: 0.22, y: 0.87 }] });
  F('d_lamp', 'Table lantern', [-1.95, 0.87, -HS + 0.38], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.5, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  F('d_hang', 'Hanging lantern', [0, 2.98 - 0.85 - 0.33, -7.0], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.75, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] }, hangOpt: { chain: true, anchor: [0, 2.98, -7.0], pivot: [0, 0.33, 0], len: 0.85 } });
  hangPic('d_pic1', 'Painting', [-1.8, 2.15, -GR - 0.06], SW_, 0.6, 0.45, M.SKETCH);
}

// ---- Living room (6 × 4 m) with a stone fireplace ----
{
  const X = HS - 0.15;
  F('l_fire', 'Fireplace', [X - 0.45, 0, -7.0], EW, g => {
    g.box(0, 0.65, 0, 1.8, 1.3, 0.9, [0.62, 0.56, 0.48], M.STONE, { r: 0.03 });
    g.box(0, 0.5, 0.2, 0.9, 0.75, 0.55, [0.06, 0.04, 0.03], M.DARK, { sharp: true });
    g.box(0, 1.33, 0.06, 2.0, 0.09, 1.0, WD.R, M.WOOD, { g: 0, r: 0.02 });
    g.box(0, 2.15, -0.08, 1.2, 1.6, 0.7, [0.6, 0.54, 0.46], M.STONE, { r: 0.03 });
    g.box(0, 0.06, 0.62, 2.0, 0.12, 0.5, [0.55, 0.5, 0.44], M.STONE, { r: 0.02 });
    for (let i = 0; i < 3; i++) g.cyl(-0.2 + i * 0.2, 0.18, 0.25, 0.06, 0.6, 8, [0.32, 0.2, 0.12], M.WOOD, { rz: PI / 2, ry: rr(-0.3, 0.3) });
    for (let i = 0; i < 7; i++) g.ell(-0.24 + i * 0.08, 0.36 + (i % 2) * 0.05, 0.28, 0.05, 0.16 + (i % 3) * 0.04, 0.04, [1.0, 0.55 + (i % 2) * 0.15, 0.18], M.FLAME, 8);
  }, { solid: true, lamp: [0, 0.45, 0.6], lampK: 1.6, phys: { mass: 900, furn: true, shapes: [SB(0, 0.65, 0, 1.8, 1.3, 0.9), SB(0, 2.15, -0.08, 1.2, 1.6, 0.7)] }, surfaces: [{ x0: -1.0, x1: 1.0, z0: -0.44, z1: 0.56, y: 1.375 }] });
  F('l_clock', 'Mantel clock', at([X - 0.45, 0, -7.0], EW, -0.6, 1.38, 0.42), EW, g => { g.box(0, 0.12, 0, 0.18, 0.24, 0.1, WD.R, M.WOOD, { r: 0.02 }); g.cyl(0, 0.14, 0.05, 0.06, 0.01, 16, CREAM, M.SHEET, { rx: PI / 2, exact: true }); }, { small: true, phys: { mass: 1.5 } });
  F('l_candle', 'Brass candlestick', at([X - 0.45, 0, -7.0], EW, 0.6, 1.38, 0.42), 0, g => { g.cyl(0, 0, 0, 0.05, 0.02, 10, BRASS, M.METAL); g.cyl(0, 0.02, 0, 0.012, 0.18, 8, BRASS, M.METAL); g.cyl(0, 0.2, 0, 0.02, 0.1, 8, CREAM, M.SHEET); g.ell(0, 0.32, 0, 0.008, 0.02, 0.008, [1, 0.75, 0.3], M.FLAME, 6); }, { small: true, phys: { mass: 0.6, shapes: [SC(0, 0, 0, 0.05, 0.3)] } });
  F('l_logs', 'Log crate', [X - 0.35, 0, -5.6], EW, g => { g.box(0, 0.18, 0, 0.6, 0.36, 0.42, WD.M, M.PLANK, { g: 0, r: 0.01 }); srand(3); for (let i = 0; i < 7; i++) g.cyl(-0.25, 0.3 + (i % 3) * 0.08, -0.13 + (i % 3) * 0.13, 0.05, 0.5, 8, [0.4, 0.28, 0.18], M.WOOD, { rz: PI / 2 }); }, { solid: true, phys: { mass: 20 } });
  F('l_rug', 'Rug', [6.0, 0, -7.0], WW, g => rugFlat(g, 2.0, 2.8), { flat: true, phys: { mass: 4, shapes: [SB(0, 0.005, 0, 2.0, 0.01, 2.8)] } });
  F('l_sofa', 'Sofa', [4.6, 0, -7.0], WW, g => { sofaG(g, 2.1, 0.92, [0.30, 0.42, 0.30]); for (const [x, c] of [[-0.6, RED], [0.6, OCHRE]]) { g.push(x, 0.62, -0.18, 0, -0.3, 0); g.ell(0, 0, 0, 0.2, 0.17, 0.07, c, M.CUSHION, 12); g.pop(); } },
    { solid: true, phys: { mass: 45, furn: true, shapes: sofaSh(2.1, 0.92) }, surfaces: [{ x0: -0.9, x1: 0.9, z0: -0.2, z1: 0.4, y: 0.46 }] });
  F('l_arm1', 'Armchair', [7.0, 0, -8.0], NW + 0.25, g => sofaG(g, 0.85, 0.85, [0.62, 0.42, 0.24]), { solid: true, phys: { mass: 18, furn: true, shapes: sofaSh(0.85, 0.85) } });
  F('l_arm2', 'Armchair', [7.0, 0, -6.05], SW_ - 0.25, g => sofaG(g, 0.85, 0.85, [0.62, 0.42, 0.24]), { solid: true, phys: { mass: 18, furn: true, shapes: sofaSh(0.85, 0.85) } });
  F('l_coffee', 'Coffee table', [6.1, 0, -7.0], WW, g => tableG(g, 1.1, 0.6, 0.42, WD.R, WD.D), { solid: true, phys: { mass: 15, furn: true, shapes: tableSh(1.1, 0.6, 0.42) }, surfaces: [{ x0: -0.55, x1: 0.55, z0: -0.3, z1: 0.3, y: 0.42 }] });
  F('l_teapot', 'Teapot', [6.05, 0.42, -7.15], 0.5, g => { g.ell(0, 0.08, 0, 0.09, 0.08, 0.09, BRASS, M.METAL, 14); g.cyl(0.09, 0.06, 0, 0.015, 0.12, 6, BRASS, M.METAL, { rz: -0.9 }); g.ell(0, 0.17, 0, 0.03, 0.02, 0.03, BRASS, M.METAL, 8); }, { small: true, phys: { mass: 0.9 } });
  for (let i = 0; i < 2; i++) F('l_cup' + i, 'Cup', [6.25 - i * 0.1, 0.42, -6.8 - i * 0.12], 0, g => { g.cyl(0, 0, 0, 0.035, 0.07, 10, [0.85, 0.82, 0.75], M.SHEET, { r2: 0.042, exact: true }); }, { small: true, phys: { mass: 0.15, shapes: [SC(0, 0, 0, 0.04, 0.07)] } });
  const bY = [0.08, 0.5, 0.92, 1.34, 1.76];
  F('l_books', 'Bookshelf', [6.4, 0, -HS + 0.15 + 0.17], NW, g => shelfG(g, 0.84, 0.34, 2.1, bY, WD.R), { solid: true, phys: { mass: 45, furn: true, shapes: shelfSh(0.84, 0.34, 2.1, bY) }, surfaces: bY.slice(1).map(y => ({ x0: -0.39, x1: 0.39, z0: -0.16, z1: 0.16, y: y + 0.025 })) });
  srand(41); let bn = 0;
  for (const row of [1, 2, 3]) { let x = -0.36; while (x < (row === 3 ? 0.0 : 0.34)) { const w = rr(0.03, 0.055), h = rr(0.2, 0.3), d = rr(0.16, 0.22), col = BOOKC[Math.floor(rnd() * BOOKC.length)];
    F('l_book' + bn++, 'Book', at([6.4, 0, -HS + 0.32], NW, x + w / 2, bY[row] + 0.025, 0.02), 0, g => standBook(g, w, h, d, col), { small: true, phys: { mass: 0.4 } }); x += w + 0.008; } }
  F('l_globe', 'Globe', at([6.4, 0, -HS + 0.32], NW, 0.2, bY[3] + 0.025, 0), 0, g => { g.cyl(0, 0, 0, 0.07, 0.02, 12, WD.D, M.WOOD); g.cyl(0, 0.02, 0, 0.012, 0.08, 6, BRASS, M.METAL); g.ell(0, 0.2, 0, 0.12, 0.12, 0.12, [0.35, 0.45, 0.4], M.MAP, 16); }, { small: true, phys: { mass: 1.2, shapes: [SB(0, 0.16, 0, 0.24, 0.32, 0.24)] } });
  F('l_side', 'Sideboard', [6.6, 0, -GR - 0.08 - 0.24], SW_, g => cabinetG(g, 1.4, 0.46, 0.85, WD.R, 2, 1), { solid: true, phys: { mass: 40, furn: true, shapes: [SB(0, 0.43, 0, 1.44, 0.87, 0.49)] }, surfaces: [{ x0: -0.7, x1: 0.7, z0: -0.22, z1: 0.22, y: 0.87 }] });
  F('l_photo', 'Family photo', at([6.6, 0, -GR - 0.32], SW_, -0.3, 0.87, 0.05), SW_, g => { g.push(0, 0.14, 0, 0, -0.2, 0); frameG(g, 0.28, 0.24, M.PHOTO); g.pop(); g.box(0, 0.05, -0.06, 0.03, 0.1, 0.1, WD.D, M.WOOD); }, { small: true, phys: { mass: 0.6, shapes: [SB(0, 0.13, 0, 0.28, 0.26, 0.08)] } });
  F('l_plant', 'Potted plant', [3.6, 0, -8.4], 0, g => potPlant(g, 0.22, 0.48, 911, true), { small: true, phys: { mass: 10, shapes: [SC(0, 0, 0, 0.22, 0.48)] } });
  hangPic('l_pic', 'Landscape painting', [3.8, 2.0, -HS + 0.17], NW, 0.8, 0.56, M.SKETCH);
  F('l_tapestry', 'Wall rug', [3.08 + 0.04, 2.3, -5.6 - 0.0], WW, g => { g.surface(8, 10, (u, v) => [(u - 0.5) * 0.7, -v * 0.95, 0.02 + 0.01 * Math.sin(u * 9)], [1, 1, 1], M.RUG, { exact: true, uv: (u, v) => [u * 1.15, v * 1.6] }); g.cyl(-0.42, 0.02, 0.04, 0.015, 0.84, 8, WD.D, M.WOOD, { rz: -PI / 2 }); },
    { small: true, phys: { mass: 1, shapes: [SB(0, -0.47, 0.02, 0.7, 0.95, 0.03, 'soft')] }, hangOpt: { anchor: [3.08 + 0.05, 2.32, -5.6], pivot: [0, 0.0, 0.0] } });
}

// ---- Bedroom 1 (parents, 4 × 7.5 m) ----
{
  const X = -HS + 0.15;
  F('b1_bed', 'Double bed', [X + 1.02, 0, 0.9], WW, g => bedG(g, 1.6, 2.0, WD.R, CREAM, [0.38, 0.45, 0.30], RED, true), { solid: true, phys: { mass: 70, furn: true, shapes: bedSh(1.6, 2.0) }, surfaces: [{ x0: -0.8, x1: 0.8, z0: -0.8, z1: 0.95, y: 0.64 }] });
  for (const [k, z] of [[0, -0.25], [1, 2.05]]) {
    F('b1_night' + k, 'Bedside table', [X + 0.25, 0, z], WW, g => cabinetG(g, 0.48, 0.4, 0.6, WD.M, 1, 1), { solid: true, phys: { mass: 10, furn: true, shapes: [SB(0, 0.3, 0, 0.5, 0.62, 0.42)] }, surfaces: [{ x0: -0.24, x1: 0.24, z0: -0.2, z1: 0.2, y: 0.62 }] });
    F('b1_lamp' + k, 'Lantern', [X + 0.25, 0.62, z], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.45, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  }
  F('b1_chest', 'Chest', [X + 2.32, 0, 0.9], WW, g => { g.box(0, 0.24, 0, 1.1, 0.44, 0.5, WD.R, M.PLANK, { g: 0, r: 0.012 }); g.box(0, 0.48, 0, 1.13, 0.06, 0.53, WD.M, M.WOOD, { g: 0, r: 0.015 }); for (const x of [-0.4, 0.4]) g.box(x, 0.25, 0, 0.05, 0.5, 0.54, C.metal, M.METAL); g.box(0, 0.38, 0.27, 0.08, 0.09, 0.02, C.brass, M.METAL); },
    { solid: true, phys: { mass: 25, furn: true }, surfaces: [{ x0: -0.55, x1: 0.55, z0: -0.25, z1: 0.25, y: 0.51 }] });
  F('b1_ward', 'Wardrobe', [-7.0, 0, -2.5 + 0.08 + 0.3], NW, g => { cabinetG(g, 1.4, 0.58, 2.0, WD.M, 2, 0); g.box(0, 2.04, 0.01, 1.48, 0.08, 0.64, WD.D, M.WOOD, { r: 0.015 }); },
    { solid: true, phys: { mass: 70, furn: true, shapes: [SB(0, 1.02, 0, 1.48, 2.05, 0.62)] }, surfaces: [{ x0: -0.7, x1: 0.7, z0: -0.29, z1: 0.29, y: 2.08 }] });
  F('b1_dresser', 'Dresser', [-8.2, 0, GR - 0.08 - 0.24], SW_, g => { cabinetG(g, 1.2, 0.46, 0.82, WD.R, 0, 4); g.box(0, 1.35, -0.2, 0.7, 0.95, 0.04, WD.R, M.WOOD, { r: 0.02 }); g.box(0, 1.35, -0.175, 0.58, 0.82, 0.01, [0.55, 0.62, 0.66], M.METAL); },
    { solid: true, phys: { mass: 35, furn: true, shapes: [SB(0, 0.42, 0, 1.24, 0.84, 0.48), SB(0, 1.35, -0.2, 0.7, 0.95, 0.05)] }, surfaces: [{ x0: -0.6, x1: 0.6, z0: -0.22, z1: 0.22, y: 0.84 }] });
  F('b1_vase', 'Flower vase', at([-8.2, 0, GR - 0.32], SW_, 0.4, 0.84, 0), 0, g => potG(g, 0.07, 0.24, [0.85, 0.8, 0.7], M.CLAY, 0.45), { small: true, phys: { mass: 0.7, shapes: [SC(0, 0, 0, 0.07, 0.25)] } });
  F('b1_rug', 'Rug', [-6.3, 0, 0.9], 0, g => rugFlat(g, 1.4, 2.2), { flat: true, phys: { mass: 3, shapes: [SB(0, 0.005, 0, 1.4, 0.01, 2.2)] } });
  F('b1_chair', 'Chair', [-5.7, 0, 3.6], -2.2, g => chairG(g, WD.M, GREEN), { phys: { mass: 6, shapes: chairSh() } });
  hangPic('b1_pic', 'Painting', [X + 0.02, 2.0, 4.2], WW, 0.5, 0.4, M.SKETCH);
  hangPic('b1_pic2', 'Painting', [-5.08 - 0.02, 1.9, 0.3], EW, 0.38, 0.3, M.PHOTO);
}

// ---- Study (4 × 5.5 m) ----
{
  const X = HS - 0.15;
  F('s_desk', 'Desk', [X - 0.36, 0, -3.0], EW, g => { tableG(g, 1.4, 0.68, 0.76, WD.R, WD.M); g.box(0.4, 0.62, 0, 0.5, 0.14, 0.6, WD.R, M.WOOD, { r: 0.01 }); },
    { solid: true, phys: { mass: 30, furn: true, shapes: tableSh(1.4, 0.68, 0.76) }, surfaces: [{ x0: -0.7, x1: 0.7, z0: -0.34, z1: 0.34, y: 0.76 }] });
  F('s_chair', 'Chair', [X - 1.0, 0, -3.0], -PI / 2, g => chairG(g, WD.M, RED), { phys: { mass: 6, shapes: chairSh() } });
  F('s_lamp', 'Lantern', at([X - 0.36, 0, -3.0], EW, 0.5, 0.76, -0.05), 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.5, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  F('s_open', 'Open book', at([X - 0.36, 0, -3.0], EW, -0.1, 0.76, 0.05), EW + 0.2, g => { g.box(0, 0.004, 0, 0.42, 0.008, 0.29, [0.36, 0.2, 0.12], M.BOOK, { exact: true }); for (const s of [-1, 1]) { g.push(s * 0.103, 0.008, 0, 0, 0, -s * 0.07); g.box(0, 0.008, 0, 0.2, 0.016, 0.27, [0.86, 0.8, 0.66], M.PAGE, { exact: true }); g.pop(); } }, { small: true, phys: { mass: 0.5 } });
  const bY = [0.08, 0.5, 0.92, 1.34, 1.76];
  for (const [k, x] of [[0, 5.9], [1, 7.1]]) {
    F('s_shelf' + k, 'Bookshelf', [x, 0, -GR + 0.08 + 0.17], SW_ + PI, g => shelfG(g, 1.0, 0.34, 2.1, bY, WD.M), { solid: true, phys: { mass: 45, furn: true, shapes: shelfSh(1.0, 0.34, 2.1, bY) }, surfaces: bY.slice(1).map(y => ({ x0: -0.47, x1: 0.47, z0: -0.16, z1: 0.16, y: y + 0.025 })) });
    srand(60 + k); let bn = 0;
    for (const row of [1, 2, 3, 4]) { let x2 = -0.43; while (x2 < 0.42) { const w = rr(0.03, 0.055), h = rr(0.2, 0.32), d = rr(0.16, 0.22), col = BOOKC[Math.floor(rnd() * BOOKC.length)];
      if (row === 4 && x2 > 0.0) break;
      F(`s_book${k}_${bn++}`, 'Book', at([x, 0, -GR + 0.25], 0, x2 + w / 2, bY[row] + 0.025, 0.02), 0, g => standBook(g, w, h, d, col), { small: true, phys: { mass: 0.4 } }); x2 += w + 0.008; } }
  }
  hangPic('s_map', 'Map of the Ghats', [7.0, 1.9, 0.42 - 0.02], SW_, 0.9, 0.62, M.MAP, CREAM);
  F('s_arm', 'Armchair', [6.1, 0, -0.6], PI - 0.5, g => sofaG(g, 0.85, 0.85, [0.5, 0.3, 0.2]), { solid: true, phys: { mass: 18, furn: true, shapes: sofaSh(0.85, 0.85) } });
  F('s_rug', 'Rug', [7.0, 0, -2.4], 0, g => rugFlat(g, 1.4, 2.0), { flat: true, phys: { mass: 3, shapes: [SB(0, 0.005, 0, 1.4, 0.01, 2.0)] } });
  F('s_globe', 'Globe', [8.4, 0, -0.1], 0, g => { g.cyl(0, 0, 0, 0.16, 0.03, 14, WD.D, M.WOOD); g.cyl(0, 0.03, 0, 0.02, 0.62, 6, WD.D, M.WOOD); g.ell(0, 0.85, 0, 0.2, 0.2, 0.2, [0.35, 0.45, 0.4], M.MAP, 18); g.cyl(0, 0.85, 0, 0.21, 0.015, 20, BRASS, M.METAL, { rx: 0.4, caps: false }); }, { phys: { mass: 5, shapes: [SC(0, 0, 0, 0.16, 0.6), SB(0, 0.85, 0, 0.42, 0.42, 0.42)] } });
}

// ---- Store room (4 × 4.5 m) ----
{
  [[6.0, 4.3, 0, 0.6, 0.45, 0.5], [6.0, 4.3, 0.5, 0.55, 0.4, 0.45], [7.4, 4.35, 0, 0.8, 0.5, 0.55], [8.4, 3.8, 0, 0.6, 0.6, 0.6], [8.4, 2.8, 0, 0.6, 0.45, 0.6]].forEach(([x, z, y, w, h, d], i) =>
    F('st_crate' + i, 'Crate', [x, y, z], rr(-0.1, 0.1), g => { g.box(0, h / 2, 0, w, h, d, [0.55, 0.38, 0.22], M.PLANK, { g: 0, r: 0.01 }); for (const s of [-1, 1]) g.box(s * (w / 2 - 0.04), h / 2, d / 2 + 0.006, 0.06, h, 0.012, WD.D, M.WOOD, { g: 1 }); }, { phys: { mass: 10 + w * 10 }, surfaces: [{ x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, y: h }] }));
  F('st_trunk', 'Trunk', [8.35, 0, 1.4], EW, g => { g.box(0, 0.25, 0, 0.9, 0.5, 0.5, WD.R, M.LEATHER, { r: 0.02 }); for (const x of [-0.3, 0.3]) g.box(x, 0.26, 0, 0.05, 0.53, 0.53, C.metal, M.METAL); }, { solid: true, phys: { mass: 20, furn: true } });
  F('st_sack', 'Sack', [6.6, 0, 2.3], 0.3, g => sackG(g, 0.24, 0.6), { small: true, phys: { mass: 18, soft: true, shapes: [SC(0, 0, 0, 0.23, 0.6)] } });
  F('st_basket', 'Basket', [5.7, 0, 1.3], 0, g => basketG(g, 0.25, 0.32), { small: true, phys: { mass: 1.5, shapes: [SC(0, 0, 0, 0.25, 0.33)] } });
  F('st_ladder', 'Ladder', [5.5, 0, 3.0], WW, g => { for (const s of [-1, 1]) g.box(s * 0.22, 1.0, 0, 0.05, 2.0, 0.05, WD.L, M.WOOD, { g: 1 }); for (let i = 0; i < 7; i++) g.box(0, 0.2 + i * 0.27, 0, 0.44, 0.04, 0.035, WD.L, M.WOOD); }, { phys: { mass: 7, shapes: [SB(0, 1.0, 0, 0.5, 2.0, 0.06)] } });
}

// ---- Entry foyer (5 × 4 m) ----
{
  const X = -HS + 0.15;
  F('f_bench', 'Shoe bench', [X + 0.22, 0, 7.0], WW, g => { g.box(0, 0.42, 0, 1.3, 0.04, 0.38, WD.L, M.WOOD, { g: 0, r: 0.01 }); g.box(0, 0.16, 0, 1.24, 0.03, 0.34, WD.M, M.WOOD, { g: 0 }); legsBox(g, 1.3, 0.38, 0.4, 0.05, WD.M, 0.02); g.box(0, 0.47, 0.02, 1.2, 0.05, 0.32, CREAM, M.CUSHION, { r: 0.02 }); },
    { solid: true, phys: { mass: 12, furn: true, shapes: [SB(0, 0.42, 0, 1.3, 0.04, 0.38), SB(0, 0.16, 0, 1.24, 0.03, 0.34), SB(-0.6, 0.2, 0, 0.05, 0.4, 0.38), SB(0.6, 0.2, 0, 0.05, 0.4, 0.38)] }, surfaces: [{ x0: -0.65, x1: 0.65, z0: -0.19, z1: 0.19, y: 0.5 }] });
  for (let i = 0; i < 3; i++) F('f_shoe' + i, 'Sandals', at([X + 0.22, 0, 7.0], WW, -0.4 + i * 0.4, 0.175, 0), WW, g => { for (const s of [-1, 1]) { g.box(s * 0.06, 0.01, 0, 0.09, 0.02, 0.26, [0.35, 0.2, 0.12], M.LEATHER, { r: 0.008 }); g.box(s * 0.06, 0.035, 0.04, 0.08, 0.025, 0.02, [0.45, 0.25, 0.14], M.LEATHER); } }, { small: true, phys: { mass: 0.4 } });
  F('f_hooks', 'Coat hooks', [-5.0, 1.75, GR + 0.08 + 0.02], SW_ + PI, g => { g.box(0, 0, 0.015, 1.2, 0.08, 0.03, WD.D, M.WOOD, { r: 0.01 }); for (const x of [-0.45, -0.15, 0.15, 0.45]) g.cyl(x, 0, 0.03, 0.012, 0.08, 6, WD.D, M.WOOD, { rx: PI / 2 }); }, { small: true, phys: { mass: 0, shapes: [SB(0, 0, 0.015, 1.2, 0.08, 0.03)] }, static: true });
  [[-0.45, [0.42, 0.25, 0.14]], [0.15, [0.25, 0.32, 0.4]]].forEach(([x, col], i) => { const anchor = [-5.0 + x, 1.75, GR + 0.08 + 0.09];
    F('f_coat' + i, i ? 'Shawl' : 'Coat', [anchor[0], anchor[1], anchor[2] + 0.02], 0, g => { for (let j = 0; j < 7; j++) for (let k = 0; k < 8; k++) { const f = (u, v) => [(u - 0.5) * (0.3 + v * 0.2), -v * 0.95, 0.03 + Math.sin(u * TAU * 2 + v * 2) * 0.015 + Math.sin(u * PI) * 0.05]; const u0 = k / 8, u1 = (k + 1) / 8, v0 = j / 7, v1 = (j + 1) / 7; g.quad(f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1), col, M.WOOL, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); } },
      { small: true, phys: { mass: 1.2, shapes: [SB(0, -0.45, 0.05, 0.4, 0.9, 0.08, 'soft')] }, hangOpt: { anchor, pivot: [0, 0, 0.03] } }); });
  F('f_umbrella', 'Umbrella pot', [-4.5, 0, GR + 0.35], 0, g => { potG(g, 0.14, 0.5, [0.42, 0.36, 0.3], M.CLAY, 0.85); for (let i = 0; i < 2; i++) { g.cyl(0.03 * i, 0.1, 0, 0.012, 0.9, 6, i ? [0.2, 0.3, 0.45] : [0.5, 0.15, 0.1], M.FELT, { rz: 0.08 - i * 0.16 }); } }, { small: true, phys: { mass: 4, shapes: [SC(0, 0, 0, 0.14, 0.5)] } });
  F('f_rug', 'Rug', [-6.5, 0, 7.4], 0, g => rugFlat(g, 1.6, 1.0), { flat: true, phys: { mass: 2, shapes: [SB(0, 0.005, 0, 1.6, 0.01, 1.0)] } });
  F('f_console', 'Console table', [-6.6, 0, HS - 0.15 - 0.2], SW_, g => tableG(g, 1.1, 0.38, 0.8, WD.R, WD.M), { solid: true, phys: { mass: 14, furn: true, shapes: tableSh(1.1, 0.38, 0.8) }, surfaces: [{ x0: -0.55, x1: 0.55, z0: -0.19, z1: 0.19, y: 0.8 }] });
  F('f_plant', 'Plant', [-6.9, 0.8, HS - 0.35], 0, g => g.plant(0, 0, 0, 0.24, 0.3, C.clay, 77), { small: true, phys: { mass: 1.2, shapes: [SC(0, 0, 0, 0.1, 0.12)] } });
}

// ---- Hall and stairs (8 × 4 m) ----
{
  F('h_cabinet', 'Cabinet', [-1.85, 0, GR + 0.08 + 0.22], 0, g => cabinetG(g, 1.0, 0.42, 0.88, WD.R, 2, 0), { solid: true, phys: { mass: 30, furn: true, shapes: [SB(0, 0.44, 0, 1.04, 0.9, 0.45)] }, surfaces: [{ x0: -0.5, x1: 0.5, z0: -0.21, z1: 0.21, y: 0.9 }] });
  F('h_lamp', 'Lantern', [-2.1, 0.9, GR + 0.32], 0, g => lanternG(g), { small: true, lamp: [0, 0.11, 0], lampK: 0.5, phys: { mass: 1.2, shapes: [SB(0, 0.15, 0, 0.15, 0.3, 0.15)] } });
  F('h_pot', 'Plant', [-1.6, 0.9, GR + 0.3], 0, g => g.plant(0, 0, 0, 0.22, 0.25, C.clay, 79), { small: true, phys: { mass: 1.2, shapes: [SC(0, 0, 0, 0.1, 0.12)] } });
  F('h_basket', 'Basket', [-1.0, 0, GR + 0.35], 0, g => basketG(g, 0.2, 0.3), { small: true, phys: { mass: 1, shapes: [SC(0, 0, 0, 0.2, 0.31)] } });
  F('h_runner', 'Runner rug', [-1.4, 0, 6.9], WW, g => rugFlat(g, 0.9, 3.0), { flat: true, phys: { mass: 3, shapes: [SB(0, 0.005, 0, 0.9, 0.01, 3.0)] } });
  for (let i = 0; i < 3; i++) hangPic('h_pic' + i, 'Painting', [1.3 + i * 0.7, 2.05 + i * 0.3, HS - 0.15 - 0.02], SW_, 0.4, 0.32, i % 2 ? M.PHOTO : M.SKETCH);
  F('h_vase', 'Big vase', [-3.6, 0, 8.4], 0, g => potG(g, 0.22, 0.6, [0.72, 0.68, 0.56], M.CLAY, 0.45), { small: true, phys: { mass: 9, shapes: [SC(0, 0, 0, 0.22, 0.6)] } });
}

// ---- Utility (2.5 × 4 m) and bathroom (2.5 × 4 m) ----
{
  F('u_tub', 'Washing tub', [5.25, 0, 7.6], 0, g => { g.cyl(0, 0, 0, 0.32, 0.38, 20, [0.6, 0.62, 0.62], M.METAL, { r2: 0.38, caps: false, exact: true }); g.cyl(0, 0, 0, 0.32, 0.01, 20, [0.55, 0.57, 0.58], M.METAL, { exact: true }); g.cyl(0, 0.3, 0, 0.36, 0.01, 20, [0.4, 0.5, 0.55], M.STONE, { exact: true }); },
    { small: true, phys: { mass: 8, shapes: [SC(0, 0, 0, 0.36, 0.38)] } });
  F('u_stone', 'Washing stone', [5.3, 0, 8.55], 0, g => g.box(0, 0.25, 0, 1.0, 0.5, 0.45, [0.5, 0.48, 0.44], M.STONE, { r: 0.04 }), { solid: true, phys: { mass: 200, furn: true } });
  for (let i = 0; i < 2; i++) F('u_bucket' + i, 'Bucket', [4.5 + i * 0.45, 0, 6.6], 0, g => { g.cyl(0, 0, 0, 0.14, 0.3, 16, i ? COPPER : [0.55, 0.56, 0.56], M.METAL, { r2: 0.17, caps: false, exact: true }); g.cyl(0, 0, 0, 0.14, 0.01, 16, [0.5, 0.5, 0.5], M.METAL, { exact: true }); g.cyl(0, 0.3, 0, 0.165, 0.012, 16, [0.4, 0.4, 0.4], M.METAL, { caps: false, exact: true }); }, { small: true, phys: { mass: 1.5, shapes: [SC(0, 0, 0, 0.16, 0.3)] } });
  const uY = [0.08, 0.6, 1.2, 1.8];
  F('u_shelf', 'Shelf', [6.42 - 0.18, 0, 7.3], EW, g => shelfG(g, 1.0, 0.32, 2.0, uY, WD.L), { solid: true, phys: { mass: 25, furn: true, shapes: shelfSh(1.0, 0.32, 2.0, uY) }, surfaces: uY.slice(1).map(y => ({ x0: -0.47, x1: 0.47, z0: -0.15, z1: 0.15, y: y + 0.025 })) });
  for (let i = 0; i < 2; i++) F('u_bsk' + i, 'Basket', at([6.24, 0, 7.3], EW, -0.22 + i * 0.44, uY[1 + i] + 0.025, 0), 0, g => basketG(g, 0.16, 0.18), { small: true, phys: { mass: 0.6, shapes: [SC(0, 0, 0, 0.16, 0.19)] } });
  F('u_broom', 'Broom', [4.3, 0, 8.6], 0, g => { g.cyl(0, 0.35, 0, 0.012, 1.0, 6, WD.L, M.WOOD, { rz: 0.15 }); g.cyl(-0.05, 0.0, 0, 0.09, 0.4, 10, C.straw, M.STRAW, { r2: 0.03, rz: 0.15 }); }, { small: true, phys: { mass: 0.5, shapes: [SB(0, 0.65, 0, 0.18, 1.3, 0.18)] } });
  // bathroom
  const X = HS - 0.15;
  F('ba_vanity', 'Vanity', [X - 0.26, 0, 5.75], EW, g => { cabinetG(g, 0.9, 0.5, 0.8, WD.R, 2, 0); g.cyl(0, 0.83, 0.02, 0.2, 0.14, 20, [0.6, 0.58, 0.55], M.STONE, { r2: 0.17, caps: false, exact: true }); g.cyl(0, 0.83, 0.02, 0.2, 0.01, 20, [0.45, 0.43, 0.4], M.STONE, { exact: true });
    g.cyl(0, 0.82, -0.2, 0.015, 0.25, 8, BRASS, M.METAL); g.box(0, 1.06, -0.13, 0.025, 0.025, 0.16, BRASS, M.METAL); g.box(0, 1.6, -0.23, 0.6, 0.75, 0.04, WD.R, M.WOOD, { r: 0.02 }); g.box(0, 1.6, -0.205, 0.5, 0.65, 0.01, [0.55, 0.62, 0.66], M.METAL); },
    { solid: true, phys: { mass: 40, furn: true, shapes: [SB(0, 0.4, 0, 0.94, 0.82, 0.53), SB(0, 1.6, -0.23, 0.6, 0.75, 0.05)] } });
  F('ba_tray', 'Shower tray', [X - 0.55, 0, HS - 0.15 - 0.55], 0, g => { g.box(0, 0.04, 0, 1.1, 0.08, 1.1, [0.62, 0.6, 0.56], M.STONE, { r: 0.02 }); g.box(-0.55, 1.0, 0, 0.04, 2.0, 1.1, [0.7, 0.78, 0.8], M.METAL, { sharp: true }); g.cyl(0.3, 2.0, 0.42, 0.08, 0.02, 14, STEEL, M.METAL); g.cyl(0.3, 2.02, 0.5, 0.012, 0.25, 6, STEEL, M.METAL, { rx: PI / 2 }); },
    { solid: true, phys: { mass: 45, furn: true, shapes: [SB(0, 0.04, 0, 1.1, 0.08, 1.1), SB(-0.55, 1.0, 0, 0.04, 2.0, 1.1)] } });
  F('ba_ladder', 'Towel ladder', [7.0, 0, HS - 0.15 - 0.2], SW_, g => { for (const s of [-1, 1]) g.box(s * 0.22, 0.85, 0, 0.045, 1.7, 0.04, WD.L, M.WOOD, { g: 1, rx: 0.12 }); for (let i = 0; i < 5; i++) g.box(0, 0.35 + i * 0.3, 0.1 - i * 0.035, 0.44, 0.03, 0.03, WD.L, M.WOOD); g.box(0, 1.0, 0.04, 0.4, 0.5, 0.03, [0.75, 0.62, 0.45], M.WOOL, { r: 0.01 }); }, { phys: { mass: 4, shapes: [SB(0, 0.85, 0, 0.5, 1.7, 0.2)] } });
  F('ba_hamper', 'Laundry hamper', [7.5, 0, 5.45], 0, g => basketG(g, 0.22, 0.55), { small: true, phys: { mass: 2, shapes: [SC(0, 0, 0, 0.22, 0.56)] } });
  F('ba_wc', 'Commode', [6.95, 0, 8.3], SW_, g => { g.cyl(0, 0, 0, 0.17, 0.4, 16, [0.88, 0.88, 0.85], M.SHEET, { r2: 0.2, exact: true }); g.box(0, 0.62, -0.2, 0.38, 0.4, 0.16, [0.88, 0.88, 0.85], M.SHEET, { r: 0.04 }); g.ell(0, 0.41, 0.02, 0.2, 0.02, 0.24, WD.L, M.WOOD, 16); }, { solid: true, phys: { mass: 35, furn: true, shapes: [SB(0, 0.4, -0.04, 0.42, 0.82, 0.5)] }, solid: true });
  F('ba_plant', 'Plant', [8.45, 0, 6.45], 0, g => potPlant(g, 0.16, 0.34, 912, false), { small: true, phys: { mass: 5, shapes: [SC(0, 0, 0, 0.16, 0.34)] } });
}

// ---- courtyard walkway extras ----
F('cw_table', 'Tea table', [3.9, 0, -2.9], 0, g => tableG(g, 0.6, 0.6, 0.5, WD.R, WD.D), { solid: true, phys: { mass: 8, furn: true, shapes: tableSh(0.6, 0.6, 0.5) }, surfaces: [{ x0: -0.3, x1: 0.3, z0: -0.3, z1: 0.3, y: 0.5 }] });
F('cw_tea', 'Tea set', [3.9, 0.5, -2.9], 0, g => { g.ell(0, 0.08, 0, 0.08, 0.075, 0.08, BRASS, M.METAL, 12); g.cyl(0.08, 0.06, 0, 0.012, 0.1, 6, BRASS, M.METAL, { rz: -0.9 }); g.cyl(0.18, 0, 0.1, 0.035, 0.06, 10, [0.85, 0.82, 0.75], M.SHEET, { exact: true }); }, { small: true, phys: { mass: 1 } });
