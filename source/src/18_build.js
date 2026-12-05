// ---------- 🔨 Build mode: place furniture, trees, plants, fences and paths; paint walls and roof; move, delete, undo ----------
const GREEN_L = [0.13, 0.3, 0.09], GREEN_D = [0.07, 0.18, 0.05];
function treeG(g, kind) {
  srand(kind.length * 31 + 7);
  if (kind === 'coconut' || kind === 'areca') { const H = kind === 'coconut' ? 7 : 8.5, r = kind === 'coconut' ? 0.16 : 0.09, bend = kind === 'coconut' ? 0.8 : 0.15;
    let p = [0, 0, 0]; for (let i = 0; i < 6; i++) { const t = (i + 1) / 6, q = [bend * t * t, H * t, 0]; g.cyl(p[0], p[1], p[2], r * (1 - 0.3 * t), H / 6 + 0.02, 8, [0.42, 0.36, 0.28], M.BARK || M.WOOD, { rz: -bend * 0.25 }); p = q; }
    for (let k = 0; k < (kind === 'coconut' ? 12 : 8); k++) { const a = k / 12 * TAU + rr(-0.2, 0.2); for (let s = 0; s < 6; s++) g.leaf(p[0] + Math.cos(a) * s * 0.35, p[1] - s * s * 0.05, p[2] + Math.sin(a) * s * 0.35, 0.5, 0.14, a, -0.2 - s * 0.12, [0.16, 0.34, 0.1]); }
    if (kind === 'coconut') for (let k = 0; k < 5; k++) g.ell(p[0] + rr(-0.25, 0.25), p[1] - 0.25, p[2] + rr(-0.25, 0.25), 0.11, 0.12, 0.11, [0.35, 0.42, 0.12], M.SHEET, 8);
    return; }
  const P = { mango: [4.2, 0.18, 2.1, [0.06, 0.2, 0.05]], jack: [5.5, 0.22, 2.0, [0.08, 0.22, 0.06]], guava: [3, 0.1, 1.4, [0.13, 0.27, 0.08]], banyan: [3.6, 0.28, 2.6, [0.07, 0.2, 0.05]] }[kind];
  const [H, r, R, col] = P; g.cyl(0, 0, 0, r, H * 0.6, 10, [0.35, 0.26, 0.18], M.WOOD, { r2: r * 0.65 });
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + rr(-0.3, 0.3), d = R * rr(0.3, 0.65), br = R * rr(0.45, 0.65);
    g.ell(Math.cos(a) * d, H * 0.6 + R * rr(0.2, 0.75), Math.sin(a) * d, br, br * 0.8, br, col.map(c => c * rr(0.85, 1.2)), M.CANOPY, 10, { lumpy: 0.18 }); }
  g.ell(0, H * 0.6 + R * 0.9, 0, R * 0.6, R * 0.5, R * 0.6, col, M.CANOPY, 10, { lumpy: 0.15 });
  if (kind === 'jack') for (let k = 0; k < 5; k++) g.ell(rr(-0.15, 0.15), H * 0.3 + rr(0, 1), rr(-0.15, 0.15), 0.12, 0.2, 0.12, [0.45, 0.5, 0.12], M.SHEET, 8);
  if (kind === 'banyan') for (let k = 0; k < 14; k++) { const a = rr(0, TAU), d = rr(0.6, R); g.cyl(Math.cos(a) * d, 0, Math.sin(a) * d, 0.025, H * 0.6 + R * 0.4, 5, [0.38, 0.3, 0.22], M.WOOD); }
}
function bushG(g, kind) {
  srand(kind.length * 13);
  const fl = { hibiscus: [0.85, 0.1, 0.12], jasmine: [0.95, 0.95, 0.9], marigold: [0.95, 0.5, 0.05] }[kind];
  if (kind === 'tulsi') { g.box(0, 0.35, 0, 0.5, 0.7, 0.5, [0.85, 0.8, 0.72], M.PLASTER, { r: 0.03 }); g.box(0, 0.72, 0, 0.56, 0.06, 0.56, [0.7, 0.4, 0.3], M.PAINT); for (let k = 0; k < 22; k++) g.leaf(rr(-0.1, 0.1), 0.78 + rr(0, 0.4), rr(-0.1, 0.1), 0.06, 0.035, rr(0, TAU), rr(-0.8, 0.5), [0.14, 0.28, 0.1]); return; }
  if (kind === 'fern') { for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; for (let s = 0; s < 4; s++) g.leaf(Math.cos(a) * s * 0.12, 0.05 + Math.sin(s * 0.7) * 0.2, Math.sin(a) * s * 0.12, 0.16, 0.07, a, -0.3 - s * 0.15, [0.08, 0.22, 0.06]); } return; }
  if (kind === 'potted') { g.plant(0, 0, 0, 0.32, 0.2, C.clay, 77); return; }
  const R = kind === 'marigold' ? 0.28 : 0.55;
  for (let k = 0; k < 5; k++) g.ell(rr(-R, R) * 0.5, R * rr(0.5, 0.9), rr(-R, R) * 0.5, R * 0.55, R * 0.5, R * 0.55, GREEN_L.map(c => c * rr(0.8, 1.2)), M.CANOPY, 8, { lumpy: 0.25 });
  for (let k = 0; k < (kind === 'marigold' ? 18 : 26); k++) { const a = rr(0, TAU), e = rr(0.2, 1.3); g.ell(Math.cos(a) * R * 0.55 * Math.sin(e), R * 0.7 + Math.cos(e) * R * 0.5, Math.sin(a) * R * 0.55 * Math.sin(e), 0.035, 0.03, 0.035, fl, M.SHEET, 6); }
}
const fenceG = (g, kind) => {
  if (kind === 'bamboo') { for (let i = 0; i < 13; i++) g.cyl(-0.96 + i * 0.16, 0, 0, 0.03, 1.05 + (i % 2) * 0.08, 6, [0.62, 0.55, 0.3], M.BAMBOO); for (const y of [0.3, 0.8]) g.cyl(-1, y, 0.04, 0.022, 2, 6, [0.55, 0.48, 0.26], M.BAMBOO, { rz: PI / 2 }); }
  else if (kind === 'wood') { for (const x of [-0.95, 0, 0.95]) g.box(x, 0.55, 0, 0.09, 1.1, 0.09, WD.M, M.WOOD); for (const y of [0.35, 0.8]) g.box(0, y, 0.05, 2, 0.1, 0.03, WD.L, M.WOOD, { g: 0 }); }
  else if (kind === 'stone') { srand(3); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) g.box(-0.85 + i * 0.34 + (r % 2) * 0.17, 0.13 + r * 0.24, 0, 0.32, 0.23, 0.35, [0.5, 0.47, 0.42].map(c => c * rr(0.8, 1.15)), M.STONE, { r: 0.03 }); }
  else if (kind === 'hedge') { for (let i = 0; i < 4; i++) g.ell(-0.75 + i * 0.5, 0.5, 0, 0.36, 0.5, 0.33, GREEN_D.map(c => c * rr(0.9, 1.3)), M.CANOPY, 8, { lumpy: 0.2 }); }
  else if (kind === 'gate') { for (const x of [-0.95, 0.95]) g.box(x, 0.6, 0, 0.12, 1.2, 0.12, WD.D, M.WOOD); for (let i = 0; i < 8; i++) g.box(-0.78 + i * 0.22, 0.55, 0.03, 0.08, 0.95, 0.025, WD.L, M.WOOD); g.box(0, 0.95, 0.05, 1.8, 0.08, 0.03, WD.M, M.WOOD); }
};
const pathG = (g, kind) => { srand(kind.length);
  if (kind === 'stone') g.box(0, 0.02, 0, 0.55, 0.04, 0.5, [0.55, 0.52, 0.46].map(c => c * rr(0.85, 1.1)), M.STONE, { r: 0.02 });
  else if (kind === 'mud') g.ell(0, 0.0, 0, 0.42, 0.02, 0.36, [0.42, 0.3, 0.2], M.EARTH, 10);
  else g.ell(0, 0.02, 0, 0.2, 0.05, 0.17, [0.48, 0.46, 0.42], M.STONE, 9, { lumpy: 0.2 }); };
// the catalogue: key → [label, tab, builder, physics, static?]
const CAT = {
  chair: ['Chair', 'Furniture', g => chairG(g), { mass: 5, furn: true, shapes: chairSh() }],
  table: ['Table', 'Furniture', g => tableG(g, 1.2, 0.75, 0.76), { mass: 18, furn: true, shapes: tableSh(1.2, 0.75, 0.76) }],
  stool: ['Stool', 'Furniture', g => stoolG(g), { mass: 2.5, furn: true }],
  bench: ['Bench', 'Furniture', g => { g.box(0, 0.44, 0, 1.4, 0.05, 0.36, WD.L, M.WOOD, { g: 0 }); for (const x of [-0.6, 0.6]) g.box(x, 0.21, 0, 0.06, 0.42, 0.3, WD.M, M.WOOD); }, { mass: 12, furn: true }],
  cot: ['Cot', 'Furniture', g => bedG(g, 0.95, 1.95), { mass: 30, furn: true, shapes: bedSh(0.95, 1.95) }],
  shelf: ['Shelf', 'Furniture', g => shelfG(g, 0.9, 0.32, 1.6, [0.05, 0.5, 0.95, 1.4]), { mass: 20, furn: true, shapes: shelfSh(0.9, 0.32, 1.6, [0.05, 0.5, 0.95, 1.4]) }],
  cabinet: ['Cabinet', 'Furniture', g => cabinetG(g, 0.9, 0.45, 0.9, WD.M, 2, 1), { mass: 25, furn: true }],
  lantern: ['Lantern', 'Furniture', g => lanternG(g), { mass: 0.8 }, false, true],
  pot: ['Clay pot', 'Furniture', g => potG(g, 0.16, 0.32, C.clay), { mass: 2 }, false, true],
  basket: ['Basket', 'Furniture', g => basketG(g, 0.2, 0.22), { mass: 0.8 }, false, true],
  sack: ['Rice sack', 'Furniture', g => sackG(g, 0.4, 0.55), { mass: 15 }],
  mango: ['Mango tree', 'Trees', g => treeG(g, 'mango'), { shapes: [SC(0, 0, 0, 0.18, 2.5)] }, true],
  jack: ['Jackfruit tree', 'Trees', g => treeG(g, 'jack'), { shapes: [SC(0, 0, 0, 0.22, 3.3)] }, true],
  guava: ['Guava tree', 'Trees', g => treeG(g, 'guava'), { shapes: [SC(0, 0, 0, 0.1, 1.8)] }, true],
  coconut: ['Coconut palm', 'Trees', g => treeG(g, 'coconut'), { shapes: [SC(0, 0, 0, 0.16, 4)] }, true],
  areca: ['Areca palm', 'Trees', g => treeG(g, 'areca'), { shapes: [SC(0, 0, 0, 0.09, 5)] }, true],
  banyan: ['Young banyan', 'Trees', g => treeG(g, 'banyan'), { shapes: [SC(0, 0, 0, 0.28, 2.2)] }, true],
  tulsi: ['Tulsi stand', 'Plants', g => bushG(g, 'tulsi'), { shapes: [SB(0, 0.36, 0, 0.56, 0.72, 0.56)] }, true],
  hibiscus: ['Hibiscus', 'Plants', g => bushG(g, 'hibiscus'), { shapes: [SC(0, 0, 0, 0.3, 0.8)] }, true],
  jasmine: ['Jasmine', 'Plants', g => bushG(g, 'jasmine'), { shapes: [SC(0, 0, 0, 0.3, 0.8)] }, true],
  marigold: ['Marigolds', 'Plants', g => bushG(g, 'marigold'), { noCollide: true }, true],
  fern: ['Fern', 'Plants', g => bushG(g, 'fern'), { noCollide: true }, true],
  potted: ['Potted plant', 'Plants', g => bushG(g, 'potted'), { mass: 4 }, false],
  bamboo: ['Bamboo fence', 'Fences', g => fenceG(g, 'bamboo'), { shapes: [SB(0, 0.55, 0, 2, 1.1, 0.1)] }, true],
  woodfence: ['Wooden fence', 'Fences', g => fenceG(g, 'wood'), { shapes: [SB(0, 0.55, 0, 2, 1.1, 0.1)] }, true],
  stonewall: ['Stone wall', 'Fences', g => fenceG(g, 'stone'), { shapes: [SB(0, 0.36, 0, 2.1, 0.72, 0.35)] }, true],
  hedge: ['Hedge', 'Fences', g => fenceG(g, 'hedge'), { shapes: [SB(0, 0.5, 0, 2, 1, 0.6)] }, true],
  gate: ['Gate', 'Fences', g => fenceG(g, 'gate'), { shapes: [SB(-0.95, 0.6, 0, 0.12, 1.2, 0.12), SB(0.95, 0.6, 0, 0.12, 1.2, 0.12)] }, true],
  pstone: ['Stone path', 'Paths', g => pathG(g, 'stone'), { noCollide: true }, true, false, true],
  pmud: ['Mud trail', 'Paths', g => pathG(g, 'mud'), { noCollide: true }, true, false, true],
  pstep: ['Stepping stones', 'Paths', g => pathG(g, 'step'), { noCollide: true }, true, false, true],
  bbench: ['Garden bench', 'Outdoor', g => { g.box(0, 0.44, 0, 1.5, 0.06, 0.42, [0.5, 0.48, 0.44], M.STONE, { r: 0.02 }); for (const x of [-0.6, 0.6]) g.box(x, 0.21, 0, 0.18, 0.42, 0.36, [0.46, 0.44, 0.4], M.STONE); }, { shapes: [SB(0, 0.24, 0, 1.5, 0.48, 0.42)] }, true],
  hay: ['Haystack', 'Outdoor', g => { srand(9); g.ell(0, 0.55, 0, 0.9, 0.75, 0.9, [0.72, 0.6, 0.3], M.STRAW || M.WICKER, 12, { lumpy: 0.15 }); }, { shapes: [SC(0, 0, 0, 0.85, 1.2)] }, true],
  birdbath: ['Bird bath', 'Outdoor', g => { g.cyl(0, 0, 0, 0.12, 0.7, 12, [0.6, 0.58, 0.52], M.STONE); g.cyl(0, 0.7, 0, 0.35, 0.08, 18, [0.6, 0.58, 0.52], M.STONE, { r2: 0.38 }); g.cyl(0, 0.76, 0, 0.3, 0.02, 18, [0.3, 0.45, 0.5], 34); }, { shapes: [SC(0, 0, 0, 0.36, 0.78)] }, true],
  gbed: ['Garden bed', 'Outdoor', g => { g.box(0, 0.13, 0, 2.0, 0.26, 1.0, [0.62, 0.35, 0.22], M.LATERITE, { r: 0.01 }); g.box(0, 0.265, 0, 1.88, 0.01, 0.88, [0.3, 0.2, 0.13], M.EARTH); }, { shapes: [SB(0, 0.13, 0, 2.0, 0.26, 1.0)] }, true],
};
const TABS = ['Furniture', 'Trees', 'Plants', 'Fences', 'Paths', 'Outdoor', 'Tinker', 'Paint'];
const PAINTS = { wallO: ['Outside walls', [['Lime white', [1.12, 1.1, 1.05]], ['Ochre', [1.15, 0.9, 0.5]], ['Terracotta', [1.05, 0.62, 0.45]], ['Mint', [0.75, 1.05, 0.88]], ['Indigo', [0.6, 0.72, 1.08]], ['As built', [1, 1, 1]]]],
  wallI: ['Inside walls', [['Lime white', [1.12, 1.1, 1.05]], ['Warm cream', [1.08, 1.0, 0.82]], ['Sky blue', [0.8, 0.95, 1.1]], ['Leaf green', [0.82, 1.05, 0.78]], ['As built', [1, 1, 1]]]],
  roof: ['Roof', [['Clay tile', [1, 1, 1]], ['Dark tile', [0.55, 0.5, 0.5]], ['Mossy tile', [0.75, 0.92, 0.6]], ['Red tile', [1.15, 0.8, 0.75]]]] };
const BUILD = { on: false, tab: 'Furniture', item: null, ry: 0, prev: null, sel: null, list: [], undo: [], redo: [], paint: { wallO: [1, 1, 1], wallI: [1, 1, 1], roof: [1, 1, 1] }, uid: 0, pathLast: null };
const prevCache = {};
function prevMesh(k) { if (!prevCache[k]) { const g = new GB(); CAT[k][2](g); prevCache[k] = buildMesh(gl, g); } return prevCache[k]; }
function spawnObj(k, pos, ry, uid) {
  const c = CAT[k], name = 'b_' + k + '_' + (uid || ++BUILD.uid), d = { name, label: c[0], kind: 'floor', pos: pos.slice(), ry, build: c[2], world: true, built: k, phys: Object.assign({}, c[3]), static: !!c[4], small: !!c[5], noCollide: !!(c[3] && c[3].noCollide) };
  if (uid) BUILD.uid = Math.max(BUILD.uid, uid);
  const g = new GB(); d.build(g); const mesh = buildMesh(gl, g), com = [0, 1, 2].map(i => (mesh.min[i] + mesh.max[i]) / 2);
  const o = { d, name, label: d.label, kind: 'floor', wall: null, mesh, min: mesh.min, max: mesh.max, com, small: d.small, solid: false, lamp: null, model: m4(), squash: 0, pos: pos.slice(), q: qFromYaw(ry), body: null, joint: null };
  o.home = { pos: pos.slice(), q: qFromYaw(ry) }; o.rad = 0.5 * Math.hypot(o.max[0] - o.min[0], o.max[1] - o.min[1], o.max[2] - o.min[2]) + 0.05;
  makeBody(o); world.addBody(o.body); o.inWorld = true; let q0 = qFromYaw(ry); if (c[7]) { const r = new CQ().setFromEuler(0, 0, c[7]); q0 = new CQ(q0.x, q0.y, q0.z, q0.w).mult(r); } o.home.q = { x: q0.x, y: q0.y, z: q0.z, w: q0.w }; placeBody(o, pos, q0); objs.push(o); byName[name] = o;
  if (k === 'gbed') { const q = qFromYaw(ry); for (let x = -0.7; x <= 0.71; x += 0.4) for (const z of [-0.22, 0.22]) { const r = qrot(q, [x, 0, z]); GARDEN_SLOTS.push({ x: pos[0] + r[0], y: pos[1] + 0.27, z: pos[2] + r[2], bed: name }); } }
  return o;
}
function unspawn(o) {
  if (grab && grab.o === o) grabEnd(); if (o.inWorld) { world.removeBody(o.body); o.inWorld = false; } const i = objs.indexOf(o); if (i >= 0) objs.splice(i, 1); delete byName[o.name]; if (selected === o) select(null);
  for (let i = GARDEN_SLOTS.length - 1; i >= 0; i--) if (GARDEN_SLOTS[i].bed === o.name) GARDEN_SLOTS.splice(i, 1);
}
const recOf = o => ({ k: o.d.built, pos: originOf(o), ry: qyaw(o.body.quaternion), uid: +o.name.split('_').pop() });
function doAction(a, rev) { // apply (or reverse) one build action
  if (a.t === 'add' && !rev && typeof noteSeen === 'function' && CAT[a.r.k]) noteSeen(CAT[a.r.k][0]);
  if (a.t === 'add') { if (rev) { const o = byName['b_' + a.r.k + '_' + a.r.uid]; if (o) unspawn(o); } else spawnObj(a.r.k, a.r.pos, a.r.ry, a.r.uid); }
  else if (a.t === 'del') { if (rev) spawnObj(a.r.k, a.r.pos, a.r.ry, a.r.uid); else { const o = byName['b_' + a.r.k + '_' + a.r.uid]; if (o) unspawn(o); } }
  else if (a.t === 'paint') BUILD.paint[a.which] = (rev ? a.prev : a.next).slice();
  buildSave();
}
function act(a) { doAction(a, false); BUILD.undo.push(a); if (BUILD.undo.length > 50) BUILD.undo.shift(); BUILD.redo.length = 0; }
function buildUndo() { const a = BUILD.undo.pop(); if (!a) return false; doAction(a, true); BUILD.redo.push(a); return true; }
function buildRedo() { const a = BUILD.redo.pop(); if (!a) return false; doAction(a, false); BUILD.undo.push(a); return true; }
function buildSave() { try { store.set('build1', { items: objs.filter(o => o.d.built && !o.d.harvest).map(recOf), paint: BUILD.paint, joints: typeof JOINTS !== 'undefined' ? JOINTS.map(j => j.rec) : [] }); } catch (e) { } }
function buildLoad() { try { const s = store.get('build1'); if (!s) return; for (const r of s.items || []) if (CAT[r.k]) spawnObj(r.k, r.pos, r.ry, r.uid); if (s.paint) Object.assign(BUILD.paint, s.paint); } catch (e) { } }
buildLoad();
RESET_HOOKS.push(pick => { if (pick) return; for (const o of objs.filter(o => o.d.built && !o.d.fixed && !o.d.bikePart)) unspawn(o); BUILD.paint = { wallO: [1, 1, 1], wallI: [1, 1, 1], roof: [1, 1, 1] }; BUILD.undo.length = BUILD.redo.length = 0; buildSave(); });
// where the pointer meets the world (ground, floors, roofs of things)
function buildHit(sx, sy) {
  const { ro, rd } = screenRay(sx, sy), from = new Vec3(...ro), to = new Vec3(...vadd(ro, vsc(rd, 120))), res = new CANNON.RaycastResult();
  world.raycastClosest(from, to, { skipBackfaces: true, collisionFilterMask: G.STATIC | G.FURN }, res);
  if (!res.hasHit) return null; return { p: [res.hitPointWorld.x, res.hitPointWorld.y, res.hitPointWorld.z], n: [res.hitNormalWorld.x, res.hitNormalWorld.y, res.hitNormalWorld.z] };
}
// ---- UI ----
const tray = document.createElement('div'); tray.id = 'buildTray'; tray.hidden = true;
tray.style.cssText = 'position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:8;width:min(96vw,760px);background:rgba(24,19,14,.9);border-radius:14px;padding:8px;color:#f3ead8;font:13px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45)';
tray.innerHTML = '<div id="btTabs" style="display:flex;gap:4px;overflow-x:auto;padding-bottom:6px"></div><div id="btItems" style="display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px"></div><div id="btBar" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"></div>';
document.body.appendChild(tray);
function trayRender() {
  const tabs = $('btTabs'), items = $('btItems'), bar = $('btBar'); tabs.innerHTML = ''; items.innerHTML = ''; bar.innerHTML = '';
  for (const t of TABS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (t === BUILD.tab) b.classList.add('on'); b.onclick = () => { BUILD.tab = t; BUILD.item = null; trayRender(); }; tabs.appendChild(b); }
  if (BUILD.tab === 'Paint') { for (const [w, [lab, sw]] of Object.entries(PAINTS)) { const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:4px;align-items:center;margin-right:10px'; row.append(lab + ':');
      for (const [n, c] of sw) { const b = document.createElement('button'); b.type = 'button'; b.title = n; b.style.cssText = `width:26px;height:26px;border-radius:50%;padding:0;border:2px solid ${BUILD.paint[w].join() === c.join() ? '#f3ead8' : 'transparent'};background:rgb(${c.map(x => Math.round(Math.min(1, x * 0.7) * 255)).join(',')})`;
        b.onclick = () => { act({ t: 'paint', which: w, prev: BUILD.paint[w].slice(), next: c.slice() }); trayRender(); }; row.appendChild(b); } items.appendChild(row); } }
  else for (const [k, c] of Object.entries(CAT)) if (c[1] === BUILD.tab) { const b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; if (k === BUILD.item) b.classList.add('on'); b.onclick = () => { BUILD.item = BUILD.item === k ? null : k; BUILD.sel = null; trayRender(); }; items.appendChild(b); }
  const mk = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; bar.appendChild(b); return b; };
  if (BUILD.sel) { bar.append(BUILD.sel.label + ': '); mk('✥ Move', () => { const o = BUILD.sel, r = recOf(o); act({ t: 'del', r }); BUILD.item = r.k; BUILD.ry = r.ry; BUILD.sel = null; trayRender(); });
    mk('↻ Turn', () => { const o = BUILD.sel, r = recOf(o); act({ t: 'del', r }); const n = Object.assign({}, r, { ry: r.ry + PI / 4, uid: ++BUILD.uid }); act({ t: 'add', r: n }); BUILD.sel = byName['b_' + n.k + '_' + n.uid]; trayRender(); });
    mk('⧉ Copy', () => { BUILD.item = BUILD.sel.d.built; BUILD.sel = null; trayRender(); }); mk('🗑 Delete', () => { act({ t: 'del', r: recOf(BUILD.sel) }); BUILD.sel = null; trayRender(); }); }
  else bar.append(BUILD.item ? (CAT[BUILD.item][6] ? 'Drag to lay a path · ' : 'Tap to place · ') + (isTouch ? '↻ to turn' : 'R or wheel turns') : 'Pick something, or tap a placed thing to move it');
  if (BUILD.tab === 'Tinker' && typeof tinkTools === 'function') tinkTools(mk, bar);
  if ((BUILD.tab === 'Making' || BUILD.tab === 'Music') && typeof makeTools === 'function') makeTools(mk);
  if (BUILD.tab === 'Science' && typeof scienceTools === 'function') scienceTools(mk);
  const sp = document.createElement('span'); sp.style.flex = '1'; bar.appendChild(sp);
  if (BUILD.item) mk('↻', () => { BUILD.ry += PI / 8; });
  mk('↶ Undo', () => { buildUndo(); trayRender(); }); mk('↷ Redo', () => { buildRedo(); trayRender(); }); mk('✓ Done', () => setBuild(false));
}
function setBuild(on) {
  if (!on && typeof TINK !== "undefined") { TINK.tool = null; TINK.first = null; }
  BUILD.on = on; tray.hidden = !on; $('bBuild').classList.toggle('on', on); BUILD.item = null; BUILD.sel = null; BUILD.prev = null;
  if (on) { if (grab) grabEnd(); BUILD.prevMode = camMode; setCamMode('fly'); trayRender(); toast('🔨 Build: pick something from the tray', 2200); } else { if (BUILD.prevMode === 'walk') setCamMode('walk'); BUILD.prevMode = null; toast('Build saved', 1500); }
}
$('bBuild').onclick = () => setBuild(!BUILD.on);
// pointer: place, lay paths, select
let bDown = null;
canvas.addEventListener('pointerdown', e => { if (!BUILD.on || e.button > 0) return; bDown = { x: e.clientX, y: e.clientY, moved: 0 };
  if (BUILD.item && CAT[BUILD.item][6]) { e.stopImmediatePropagation(); canvas.setPointerCapture(e.pointerId); bDown.path = true; BUILD.pathLast = null; placePathAt(e); } }, true);
canvas.addEventListener('pointermove', e => { if (!BUILD.on) return; const r = canvas.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width, sy = (e.clientY - r.top) / r.height;
  if (bDown) bDown.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
  if (bDown && bDown.path) { e.stopImmediatePropagation(); placePathAt(e); return; }
  if (BUILD.item) { const h = buildHit(sx, sy); BUILD.prev = h ? { p: h.p, ok: h.n[1] > 0.6 } : null; } }, true);
canvas.addEventListener('pointerup', e => { if (!BUILD.on || !bDown) return; const d = bDown; bDown = null; if (d.path) { e.stopImmediatePropagation(); return; } if (d.moved > 8) return;
  const r = canvas.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width, sy = (e.clientY - r.top) / r.height;
  if (BUILD.item) { const h = buildHit(sx, sy); if (!h || h.n[1] < 0.6) { toast('Can\'t place there', 1200); return; } act({ t: 'add', r: { k: BUILD.item, pos: h.p, ry: BUILD.ry, uid: ++BUILD.uid } }); sndHit(1.2, 'wood', 'place'); return; }
  const pk = pickAt(sx, sy, false); BUILD.sel = pk && pk.o && pk.o.d.built && !pk.o.d.fixed ? pk.o : null; trayRender(); }, true);
function placePathAt(e) { const r = canvas.getBoundingClientRect(), h = buildHit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!h || h.n[1] < 0.6) return;
  if (BUILD.pathLast && vlen(vsub(h.p, BUILD.pathLast)) < 0.5) return; const ry = BUILD.pathLast ? Math.atan2(h.p[0] - BUILD.pathLast[0], h.p[2] - BUILD.pathLast[2]) : BUILD.ry;
  act({ t: 'add', r: { k: BUILD.item, pos: vadd(h.p, [0, 0.005, 0]), ry: ry + rr(-0.2, 0.2), uid: ++BUILD.uid } }); BUILD.pathLast = h.p; }
addEventListener('keydown', e => { if (!BUILD.on || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
  if (k === 'r') { BUILD.ry += PI / 8; e.stopImmediatePropagation(); }
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.stopImmediatePropagation(); buildUndo(); trayRender(); }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); e.stopImmediatePropagation(); buildRedo(); trayRender(); }
  if (k === 'delete' && BUILD.sel) { act({ t: 'del', r: recOf(BUILD.sel) }); BUILD.sel = null; trayRender(); }
  if (k === 'escape') setBuild(false); }, true);
canvas.addEventListener('wheel', e => { if (!BUILD.on || !BUILD.item) return; e.stopImmediatePropagation(); e.preventDefault(); BUILD.ry += Math.sign(e.deltaY) * PI / 16; }, { capture: true, passive: false });
// the see-through placing preview (drawn highlighted, pulsing)
const prevM = m4();
EXTRA_DRAW.push((prog, shadow) => {
  if (shadow || !BUILD.on || !BUILD.item || !BUILD.prev) return;
  const ok = BUILD.prev.ok; prog.f('uHi', ok ? 0.45 + 0.2 * Math.sin(performance.now() / 160) : 0.9).f('uOff', ok ? 0 : 1);
  m4trs(prevM, BUILD.prev.p, qFromYaw(BUILD.ry), [1, 1, 1], [0, 0, 0]); drawMesh(prog, prevMesh(BUILD.item), prevM); prog.f('uHi', 0).f('uOff', 0);
  if (BUILD.sel) { /* selection highlight handled by the main loop through `selected` */ }
});
