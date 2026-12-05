// ---------- the bible world: walk-in watermill workshop and its cabin, the banyan's swinging roots and shady bench, an episode pond switch, lighting looks, chore notes ----------
const WORLDCFG = { pond: false };
try { const s = store.get('world1'); if (s) Object.assign(WORLDCFG, s); } catch (e) { }
// ---- the watermill workshop: stone base, plastered walls with an open doorway, tiled roof, workbenches and Leo's half-made inventions inside ----
const PL_C = [0.86, 0.8, 0.68], WDK = [0.42, 0.28, 0.16];
CAT.millhouse = ['Watermill workshop', 'World', g => {
  g.box(0, -0.4, 0, 5.4, 1.4, 4.6, [1, 1, 1], M.STONE, { r: 0.03 }); g.box(0, 0.31, 0, 4.7, 0.02, 3.9, [0.5, 0.36, 0.22], M.PLANK || M.WOOD, { g: 0 });
  const H = 2.8, y = 0.3 + H / 2, T = 0.15;
  // long walls with a window each, so daylight reaches the bench
  const winWall = (z, w0, w1) => { g.box((-2.4 + w0) / 2, y, z, w0 + 2.4, H, T, PL_C, M.PLASTER); g.box((w1 + 2.4) / 2, y, z, 2.4 - w1, H, T, PL_C, M.PLASTER);
    g.box((w0 + w1) / 2, 0.3 + 0.55, z, w1 - w0, 1.1, T, PL_C, M.PLASTER); g.box((w0 + w1) / 2, 0.3 + 2.45, z, w1 - w0, 0.7, T, PL_C, M.PLASTER);
    g.box((w0 + w1) / 2, 0.3 + 1.12, z, w1 - w0 + 0.1, 0.05, T + 0.08, C.wood, M.WOOD); for (const x of [w0 + 0.02, (w0 + w1) / 2, w1 - 0.02]) g.box(x, 0.3 + 1.6, z, 0.05, 1.0, T + 0.02, C.wood, M.WOOD); };
  winWall(-2.0 + T / 2, -0.6, 0.6); winWall(2.0 - T / 2, 0.9, 1.9); g.box(2.4 - T / 2, y, 0, T, H, 4.0, PL_C, M.PLASTER);
  g.box(-2.4 + T / 2, y, -1.25, T, H, 1.5, PL_C, M.PLASTER); g.box(-2.4 + T / 2, y, 1.25, T, H, 1.5, PL_C, M.PLASTER); g.box(-2.4 + T / 2, 0.3 + 2.45, 0, T, 0.7, 1.0, PL_C, M.PLASTER);   // the doorway
  for (const s of [-1, 1]) { g.push(0, 3.1, s * 1.15, 0, s * 0.62, 0); g.box(0, 0, 0, 5.6, 0.08, 2.75, [1, 1, 1], M.TILE, { uvs: 1 }); g.pop(); } g.box(0, 3.95, 0, 5.7, 0.14, 0.2, [0.55, 0.24, 0.14], M.TILE, { r: 0.04 });
  for (const s of [-1, 1]) g.tri([s * 2.4, 3.1, -2.0], [s * 2.4, 3.1, 2.0], [s * 2.4, 3.9, 0], PL_C, M.PLASTER);
  g.box(2.42, 1.9, 0, 0.06, 0.6, 0.8, C.wood, M.WOOD);
  // inside: a long workbench with tools, shelves of jars and parts, a stool, a half-built cart, a kite frame on the wall, a lantern
  g.box(0.2, 1.15, -1.55, 3.2, 0.07, 0.65, WDK, M.WOOD, { g: 0 }); for (const x of [-1.25, 1.65]) for (const z of [-1.8, -1.3]) g.box(x, 0.72, z, 0.07, 0.85, 0.07, WDK, M.WOOD);
  g.box(-0.6, 1.24, -1.6, 0.4, 0.1, 0.18, [0.5, 0.5, 0.52], M.METAL); g.box(0.1, 1.22, -1.5, 0.3, 0.04, 0.05, [0.35, 0.25, 0.15], M.WOOD, { ry: 0.4 }); g.cyl(0.6, 1.19, -1.6, 0.06, 0.08, 10, [0.55, 0.55, 0.58], M.METAL);
  g.box(0.9, 1.2, -1.5, 0.5, 0.02, 0.3, [0.9, 0.86, 0.75], M.PAGE, { ry: -0.2 });   // a sketch on the bench
  g.push(-0.2, 0.3, 1.72, 0); shelfG(g, 1.2, 0.3, 1.8, [0.05, 0.5, 0.95, 1.4], WDK, false); g.pop();
  for (let i = 0; i < 6; i++) g.cyl(-1.0 + i * 0.3, 0.3 + 0.45 + 0.37 * (i % 3), 1.75, 0.06, 0.14, 10, [0.55, 0.6, 0.5].map(c => c * (0.8 + 0.1 * i)), M.CLAY);
  g.box(1.3, 0.5, 1.2, 1.1, 0.04, 0.5, [0.6, 0.42, 0.24], M.WOOD, { g: 0 }); for (const [x, z] of [[0.85, 0.95], [1.75, 0.95], [0.85, 1.45], [1.75, 1.45]]) g.cyl(x, 0.48, z, 0.12, 0.04, 14, [0.25, 0.2, 0.16], M.WOOD, { rx: PI / 2 });   // half-built cart
  g.box(-2.25, 1.8, -0.9, 0.02, 0.8, 0.6, [0.85, 0.2, 0.2], M.PAINT, { rx: 0.78 }); g.push(0.6, 0.3, -0.85, 0); stoolG(g, 0.16, 0.5); g.pop();
}, { shapes: [SB(0, -0.4, 0, 5.4, 1.4, 4.6), SB(0, 1.7, -1.93, 4.8, 2.8, 0.15), SB(0, 1.7, 1.93, 4.8, 2.8, 0.15), SB(2.33, 1.7, 0, 0.15, 2.8, 4.0), SB(-2.33, 1.7, -1.25, 0.15, 2.8, 1.5), SB(-2.33, 1.7, 1.25, 0.15, 2.8, 1.5), SB(0.2, 0.75, -1.55, 3.2, 0.8, 0.65), SB(0, 1.2, 1.75, 1.2, 1.8, 0.3)] }, true];
// ---- the cabin beside the mill: logs, a door, a cot, a table and crates ----
CAT.cabin = ['Cabin', 'World', g => { srand(44); const LOG = [0.48, 0.34, 0.2];
  for (let r = 0; r < 9; r++) { const y = 0.15 + r * 0.26; for (const s of [-1, 1]) g.cyl(-2.1, y, s * 1.7, 0.13, 4.2, 8, LOG.map(c => c * rr(0.9, 1.1)), M.WOOD, { rz: -PI / 2 });
    g.cyl(2.0, y, -1.85, 0.13, 3.7, 8, LOG.map(c => c * rr(0.9, 1.1)), M.WOOD, { rx: PI / 2 }); if (r > 7 || true) { if (y < 2.1) { g.cyl(-2.0, y, -1.85, 0.13, 1.25, 8, LOG, M.WOOD, { rx: PI / 2 }); g.cyl(-2.0, y, 0.6, 0.13, 1.25, 8, LOG, M.WOOD, { rx: PI / 2 }); } else g.cyl(-2.0, y, -1.85, 0.13, 3.7, 8, LOG, M.WOOD, { rx: PI / 2 }); } }
  g.box(0, 0.06, 0, 4.0, 0.06, 3.4, [0.5, 0.36, 0.22], M.PLANK || M.WOOD, { g: 0 });
  for (const s of [-1, 1]) { g.push(0, 2.6, s * 1.0, 0, s * 0.55, 0); g.box(0, 0, 0, 4.8, 0.08, 2.4, [0.3, 0.24, 0.18], M.WOOD, { g: 0 }); g.pop(); } for (const s of [-1, 1]) g.tri([s * 2.0, 2.45, -1.8], [s * 2.0, 2.45, 1.8], [s * 2.0, 3.25, 0], LOG, M.WOOD);
  g.push(1.3, 0.1, 0.1, 0); bedG(g, 0.9, 1.9); g.pop(); g.box(1.2, 0.4, -1.2, 1.0, 0.04, 0.6, [0.55, 0.38, 0.2], M.WOOD); for (let i = 0; i < 3; i++) g.box(1.4 - i * 0.5, 0.22, 1.35, 0.45, 0.4, 0.4, [0.62, 0.48, 0.3], M.WOOD, { r: 0.01 }); },
  { shapes: [SB(0, 1.2, -1.75, 4.2, 2.4, 0.26), SB(0, 1.2, 1.75, 4.2, 2.4, 0.26), SB(2.0, 1.2, 0, 0.26, 2.4, 3.7), SB(-2.0, 1.2, -1.25, 0.26, 2.4, 1.25), SB(-2.0, 1.2, 1.25, 0.26, 2.4, 1.25), SB(0, 0.05, 0, 4, 0.1, 3.4), SB(1.3, 0.55, 0.1, 0.9, 0.5, 1.9)] }, true];
{ const mh = spawnObj('millhouse', [MILL.c[0], MILL.base, MILL.c[1]], MILL.ry, 900001); mh.d.fixed = true; mh.d.harvest = true; mh.lamp = [0.3, 2.5, -0.6]; mh.d.lampK = 1.5;
  const cp = [MILL.c[0] + MILL.perp[0] * 7.5 + MILL.flow[0] * 2, 0, MILL.c[1] + MILL.perp[2] * 7.5 + MILL.flow[2] * 2]; cp[1] = TH(cp[0], cp[2]); const cb = spawnObj('cabin', cp, MILL.ry + PI, 900002); cb.d.fixed = true; cb.d.harvest = true; }
// ---- the banyan: grab a hanging root and swing (W pumps, Space lets go); sit on the bench for a quiet moment ----
const SWG = { root: null, th: 0, w: 0, yaw: 0 };
function nearRoot() { if (!BANYAN.roots) return null; let best = null, bd = 1.6; for (const r of BANYAN.roots) { const d = Math.hypot(r[0] - PL.p[0], r[2] - PL.p[2]); if (d < bd) { bd = d; best = r; } } return best; }
function rootSwing(dt, fx, fz, jump) {
  const r = SWG.root, L = r[1] - r[3] + 0.3; SWG.w += (-9.8 / L * Math.sin(SWG.th) + fz * 1.6 * Math.cos(SWG.th)) * dt; SWG.w *= 0.995; SWG.th = clamp(SWG.th + SWG.w * dt, -1.2, 1.2);
  const dir = [Math.sin(SWG.yaw), 0, -Math.cos(SWG.yaw)], p = [r[0] + dir[0] * Math.sin(SWG.th) * L, r[1] - Math.cos(SWG.th) * L, r[2] + dir[2] * Math.sin(SWG.th) * L];
  cam.pos = vadd(p, [0, 0.4, 0]); PL.p = vadd(p, [0, -1.15, 0]);
  if (jump) { TRAVEL.fn = null; walkTo(vadd(p, [dir[0] * SWG.w * 0.6, 0.5, dir[2] * SWG.w * 0.6])); toast('Wheee — let go!', 900); }
}
function benchRest(dt, fx, fz, jump) { const b = BANYAN.bench; cam.pos = [b[0], b[1] + 1.15, b[2]]; PL.p = [b[0], b[1] + 0.45, b[2]]; if ((SWG.chimeT = (SWG.chimeT || 0) - dt) < 0 && AUD.ctx && S.sound) { SWG.chimeT = rr(2.5, 5); tone([523, 587, 659, 784, 880][Math.floor(Math.random() * 5)] * 0.5, 0.05, 2.5); }
  if (jump || fx || fz) { TRAVEL.fn = null; walkTo([b[0] + 1, b[1] + 1.6, b[2] + 1]); } }
function banyanTick() { if (camMode !== 'walk' || TRAVEL.fn) { $('bRoot').hidden = true; return; } const r = nearRoot(), b = BANYAN.bench, nb = b && Math.hypot(b[0] - PL.p[0], b[2] - PL.p[2]) < 1.8;
  $('bRoot').hidden = !(r || nb); $('bRoot').textContent = r ? '🌿 Swing' : '🪑 Sit'; $('bRoot').onclick = () => { if (r) { SWG.root = r; SWG.th = -0.4; SWG.w = 0; SWG.yaw = cam.yaw; TRAVEL.fn = rootSwing; toast('Holding the root · W pumps · Space lets go', 2000); } else { TRAVEL.fn = benchRest; toast('A quiet moment under the banyan · any key to stand', 2200); } }; }
{ const b = document.createElement('button'); b.id = 'bRoot'; b.type = 'button'; b.hidden = true; b.style.cssText = 'position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:7;font-size:16px;padding:8px 12px;border-radius:12px'; document.body.appendChild(b); }
// ---- episode pond: the bible has no permanent pond; switch it on when an episode needs one ----
const meadowDisc = (() => { const g = new GB(); g.cyl(0, 0, 0, POND.R + 0.8, 0.02, 28, [0.07, 0.13, 0.045], M.GRASS, { keepSeg: true }); return buildMesh(gl, g); })();
const mdM = m4();
EXTRA_DRAW.push((prog, shadow) => { if (shadow || WORLDCFG.pond) return; m4trs(mdM, [POND.x, POND.wy + 0.05, POND.z], qFromYaw(0), [1, 1, 1], [0, 0, 0]); drawMesh(prog, meadowDisc, mdM); });
// ---- bible lighting looks, in one tap ----
const LOOKS = { 'Warm daylight': { time: 11, weather: 'clear' }, 'Soft cloudy': { time: 13, weather: 'cloudy' }, 'Misty morning': { time: 6.6, weather: 'mist' }, 'Monsoon': { time: 15, weather: 'rain', season: 'monsoon' }, 'Evening': { time: 18.1, weather: 'clear' } };
function applyLook(n) { const L0 = LOOKS[n]; for (const k in L0) { S[k] = L0[k]; const el = $(k); if (el) { el.value = L0[k]; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); } } saveSettings(); toast(n, 1000); }
// ---- chore notes from Amma and Appa, ticked off as you do them ----
const CHORES = [['water', 'Water the kitchen garden'], ['well', 'Draw a bucket from the well'], ['cook', 'Cook something for lunch'], ['board', 'Write today\'s plan on the whiteboard']];
const CH = { day: new Date().toDateString(), done: {} };
try { const s = store.get('chores1'); if (s && s.day === CH.day) CH.done = s.done; } catch (e) { }
const choreEl = document.createElement('div'); choreEl.style.cssText = 'position:fixed;left:max(10px,env(safe-area-inset-left,0px));top:max(100px,calc(env(safe-area-inset-top,0px) + 100px));z-index:5;background:#fdf3c4;color:#3a3020;padding:8px 10px 6px;border-radius:4px;font:13px/1.5 "Segoe Print","Comic Sans MS",cursive;box-shadow:2px 3px 10px rgba(0,0,0,.35);transform:rotate(-1.5deg);max-width:220px;cursor:pointer'; document.body.appendChild(choreEl);
function choreRender() { choreEl.innerHTML = '<b>📝 Today — love, Amma & Appa</b>'; for (const [k, t] of CHORES) { const d = document.createElement('div'); d.textContent = (CH.done[k] ? '☑ ' : '☐ ') + t; if (CH.done[k]) d.style.textDecoration = 'line-through'; choreEl.appendChild(d); }
  if (CHORES.every(([k]) => CH.done[k])) { const d = document.createElement('div'); d.textContent = '⭐ All done! Good day, Leo.'; choreEl.appendChild(d); } }
choreEl.onclick = () => { choreEl.classList.toggle('min'); choreEl.style.maxHeight = choreEl.classList.contains('min') ? '24px' : ''; choreEl.style.overflow = 'hidden'; };
function choreDone(k) { if (CH.done[k]) return; CH.done[k] = true; try { store.set('chores1', CH); } catch (e) { } choreRender(); toast('📝 Chore done: ' + CHORES.find(c => c[0] === k)[1].toLowerCase(), 1800); }
function choreTick() {
  if (GARDEN.slots.some(s => s.crop && s.water > 0.9)) choreDone('water');
  if (byName.wellbucket && byName.wellbucket.full) choreDone('well');
  if (CONTS.some(o => o.c && (o.c.dish || (o.c.food && o.c.food !== 'grated')))) choreDone('cook');
  if (WB.saveT > 0) choreDone('board');
}
choreEl.id = 'chores'; choreEl.hidden = true; // shown only from the menu (📝 Today's list)
choreRender(); if (isTouch) { choreEl.classList.add('min'); choreEl.style.maxHeight = '24px'; choreEl.style.overflow = 'hidden'; }
// ---- settings: pond switch and the looks, added to the Controls panel ----
{ const anchor = $('vegOn') && $('vegOn').closest('.row'); if (anchor) { const r = document.createElement('div'); r.className = 'row two'; r.innerHTML = '<label><input type="checkbox" id="pondOn"> Episode pond (the bible has none by default)</label>'; anchor.after(r);
    $('pondOn').checked = WORLDCFG.pond; $('pondOn').onchange = e => { WORLDCFG.pond = e.target.checked; try { store.set('world1', WORLDCFG); } catch (er) { } toast(WORLDCFG.pond ? 'Pond on' : 'Pond off · meadow instead', 1200); }; }
  const t = $('time') && $('time').closest('.row'); if (t) { const r = document.createElement('div'); r.className = 'row'; r.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px'; for (const n in LOOKS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => applyLook(n); r.appendChild(b); } t.before(r); } }
{ const bar = $('cineBar'); if (bar) { const sel = document.createElement('select'); sel.innerHTML = '<option value="">Look…</option>' + Object.keys(LOOKS).map(n => `<option>${n}</option>`).join(''); sel.onchange = () => { if (sel.value) applyLook(sel.value); sel.value = ''; }; bar.insertBefore(sel, bar.firstChild); } }
window.__W = { choreEl, invent, NOTE, INV, kolamLine, KOLAM, KC, paintNow, EASEL, storyOpen, STORY, albumOpen, ALBUM, BIKE, bikeToggle, BIKE_PARTS, tinkRun, tinkReset, makeJoint, JOINTS, TINK, WORLDCFG, applyLook, CH, noteOpen, POWER, DAMS, floatTest, MILL, BANYAN, TRAVEL, storyPlay, REEL, zipStart, ZIP, SWG, TH, nearRoot };
