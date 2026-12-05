// ---------- the kitchen garden: plant, water, watch it grow over in-game days, harvest for the kitchen ----------
// Crops: [label, days to ripen, leaf colour, fruit colour, ingredient]
const CROPS = { tomato: ['Tomato', 4, [0.18, 0.34, 0.1], [0.85, 0.15, 0.08], 'veg'], chilli: ['Green chilli', 4, [0.16, 0.32, 0.1], [0.2, 0.55, 0.12], 'spice'],
  brinjal: ['Brinjal', 5, [0.2, 0.3, 0.14], [0.3, 0.08, 0.28], 'veg'], okra: ['Okra', 3, [0.16, 0.36, 0.12], [0.35, 0.6, 0.2], 'veg'],
  curry: ['Curry leaves', 2, [0.1, 0.3, 0.08], null, 'spice'], banana: ['Banana', 5, [0.22, 0.42, 0.14], [0.9, 0.78, 0.2], 'fruit'] };
const STAGES = ['Seed', 'Sprout', 'Leafy', 'Flowering', 'Fruiting', 'Ready'];
const GARDEN = { daySec: 600, slots: GARDEN_SLOTS, saveT: 0 };
// meshes for every crop at every stage
function cropG(g, k, st) {
  const [, , lc, fc] = CROPS[k]; srand(k.length * 17 + st);
  g.ell(0, -0.005, 0, 0.09, 0.025, 0.09, [0.28, 0.19, 0.12], M.EARTH, 8);   // the little mound
  if (st === 0) { for (let i = 0; i < 3; i++) g.ell(rr(-0.02, 0.02), 0.012, rr(-0.02, 0.02), 0.008, 0.005, 0.006, [0.75, 0.68, 0.5], M.SHEET, 5); return; }
  const H = k === 'banana' ? [0, 0.12, 0.45, 0.9, 1.3, 1.5][st] : k === 'curry' ? [0, 0.08, 0.25, 0.4, 0.5, 0.55][st] : [0, 0.07, 0.25, 0.45, 0.6, 0.65][st];
  if (st === 1) { g.cyl(0, 0, 0, 0.004, H, 4, lc, M.LEAF); for (const s of [-1, 1]) g.leaf(0, H, 0, 0.035, 0.022, s > 0 ? 0 : PI, -0.3, lc); return; }
  if (k === 'banana') { g.cyl(0, 0, 0, 0.06 * H, H * 0.75, 8, [0.4, 0.45, 0.22], M.WOOD, { r2: 0.04 * H });
    for (let i = 0; i < 6 + st; i++) { const a = i / (6 + st) * TAU; g.leaf(0, H * 0.75, 0, 0.35 * H + 0.1, 0.12 * H + 0.03, a, -0.5 + rr(-0.2, 0.3), lc); }
    if (st >= 4) for (let i = 0; i < 8; i++) g.ell(0.1 + rr(-0.03, 0.03), H * 0.55 - i * 0.03, rr(-0.04, 0.04), 0.018, 0.05, 0.018, st === 5 ? fc : [0.35, 0.55, 0.15], M.SHEET, 6, { rz: 0.4 });
    return; }
  g.cyl(0, 0, 0, 0.006 + 0.004 * st, H, 5, lc.map(c => c * 0.8), M.LEAF);
  const nl = k === 'curry' ? 10 + st * 6 : 5 + st * 4;
  for (let i = 0; i < nl; i++) { const y = H * rr(0.2, 1); g.leaf(rr(-0.03, 0.03), y, rr(-0.03, 0.03), (k === 'curry' ? 0.035 : 0.07) * (0.7 + st * 0.1), k === 'curry' ? 0.016 : 0.045, rr(0, TAU), rr(-1, 0.6), lc.map(c => c * rr(0.85, 1.15))); }
  if (st === 3 && k !== 'curry') for (let i = 0; i < 4; i++) g.ell(rr(-0.08, 0.08), H * rr(0.5, 0.95), rr(-0.08, 0.08), 0.012, 0.01, 0.012, k === 'brinjal' ? [0.6, 0.4, 0.8] : k === 'okra' ? [0.95, 0.85, 0.4] : [0.95, 0.85, 0.2], M.SHEET, 5);
  if (st >= 4 && fc) for (let i = 0; i < 5; i++) { const x = rr(-0.08, 0.08), y = H * rr(0.35, 0.85), z = rr(-0.08, 0.08), col = st === 5 ? fc : [0.3, 0.55, 0.15];
    if (k === 'tomato') g.ell(x, y, z, 0.025, 0.023, 0.025, col, M.SHEET, 8); else if (k === 'chilli') g.ell(x, y, z, 0.007, 0.035, 0.007, st === 5 && i % 2 ? [0.75, 0.1, 0.05] : col, M.SHEET, 6, { rz: 0.3 });
    else if (k === 'brinjal') g.ell(x, y - 0.03, z, 0.025, 0.055, 0.025, col, M.SHEET, 8); else g.ell(x, y, z, 0.009, 0.045, 0.009, col, M.SHEET, 6); }
}
const CROP_MESH = {}; for (const k in CROPS) CROP_MESH[k] = [0, 1, 2, 3, 4, 5].map(st => { const g = new GB(); cropG(g, k, st); return buildMesh(gl, g); });
const wetMesh = (() => { const g = new GB(); g.ell(0, -0.002, 0, 0.19, 0.006, 0.19, [0.22, 0.15, 0.1], M.EARTH, 12); return buildMesh(gl, g); })();
try { const s = store.get('garden1'); if (s) s.forEach((v, i) => { if (GARDEN.slots[i] && v) Object.assign(GARDEN.slots[i], v); }); } catch (e) { }
function gardenSave() { try { store.set('garden1', GARDEN.slots.map(s => s.crop ? { crop: s.crop, grow: s.grow, water: s.water, dry: s.dry } : null)); } catch (e) { } }
const stageOf = s => s.crop ? Math.min(5, Math.floor(s.grow / CROPS[s.crop][1] * 5 + 1e-6)) : -1;
// growth: one in-game day passes every GARDEN.daySec real seconds; plants only grow while their soil is wet
function gardenTick(dt) {
  const day = dt / GARDEN.daySec, rain = L.rain > 0.3;
  for (const s of GARDEN.slots) { if (rain) s.water = 1; if (!s.crop) continue;
    if (s.water > 0) { s.grow = Math.min(CROPS[s.crop][1], s.grow + day); s.water = Math.max(0, s.water - day * 1.2); s.dry = 0; } else s.dry = (s.dry || 0) + day; }
  if ((GARDEN.saveT -= dt) < 0) { GARDEN.saveT = 8; gardenSave(); }
}
const gM = m4();
EXTRA_DRAW.push((prog, shadow) => {
  for (const s of GARDEN.slots) {
    if (Math.hypot(s.x - cam.pos[0], s.z - cam.pos[2]) > (shadow ? 14 : 45)) continue;
    if (!shadow && s.water > 0.05) { m4trs(gM, [s.x, s.y, s.z], qFromYaw(0), [1, 1, 1], [0, 0, 0]); drawMesh(prog, wetMesh, gM); }
    if (!s.crop) continue; const st = stageOf(s), wilt = s.dry > 1 ? Math.min(1, s.dry - 1) : 0;
    const q = new CQ().setFromEuler(wilt * 0.5, (s.x * 7.3 + s.z * 3.1) % TAU, 0);
    m4trs(gM, [s.x, s.y, s.z], q, [1, 1 - wilt * 0.3, 1], [0, 0, 0]); drawMesh(prog, CROP_MESH[s.crop][st], gM);
  }
});
// tapping in the garden: plant an empty spot, harvest a ripe one; with the watering can, water it
function slotAt(sx, sy) { const { ro, rd } = screenRay(sx, sy); let best = null, bd = 0.22;
  for (const s of GARDEN.slots) { if (Math.abs(rd[1]) < 1e-3) continue; const t = (s.y - ro[1]) / rd[1]; if (t < 0 || t > 4) continue; const p = vadd(ro, vsc(rd, t)), d = Math.hypot(p[0] - s.x, p[2] - s.z); if (d < bd) { bd = d; best = s; } }
  return best; }
const picker = document.createElement('div'); picker.hidden = true;
picker.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;background:rgba(28,22,16,.95);color:#f3ead8;padding:14px;border-radius:14px;font:14px system-ui,sans-serif;max-width:92vw;box-shadow:0 10px 36px rgba(0,0,0,.5)';
document.body.appendChild(picker);
function plantPicker(s) {
  picker.innerHTML = '<b>Plant a seed</b><div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0"></div><div style="font-size:12px;opacity:.8">Growing speed: <select id="gSpd"><option value="600">1 day = 10 min</option><option value="300">1 day = 5 min</option><option value="60">1 day = 1 min</option></select></div><button type="button" id="gX" style="margin-top:10px">Cancel</button>';
  const row = picker.querySelector('div');
  for (const [k, c] of Object.entries(CROPS)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${c[0]} · ${c[1]} days`; b.onclick = () => { s.crop = k; s.grow = 0; s.dry = 0; picker.hidden = true; sndHit(0.8, 'soft', 'seed'); say(`${c[0]} planted · keep the soil wet`); gardenSave(); }; row.appendChild(b); }
  const sp = picker.querySelector('#gSpd'); sp.value = String(GARDEN.daySec); sp.onchange = () => { GARDEN.daySec = +sp.value; try { store.set('gardenSpd', GARDEN.daySec); } catch (e) { } };
  picker.querySelector('#gX').onclick = () => { picker.hidden = true; }; picker.hidden = false;
}
try { const v = store.get('gardenSpd'); if (v) GARDEN.daySec = v; } catch (e) { }
function harvest(s) {
  const c = CROPS[s.crop], n = s.crop === 'banana' ? 1 : 3, base = [s.x, s.y + 0.15, s.z];
  for (let i = 0; i < n; i++) { const k = 'h_' + s.crop; if (!CAT[k]) CAT[k] = [c[0], 'Harvest', g => { srand(i); const fc = c[3] || c[2];
      if (s.crop === 'banana') { for (let j = 0; j < 6; j++) g.ell(j * 0.03 - 0.075, 0.03, 0, 0.018, 0.02, 0.07, fc, M.SHEET, 6, { rz: 0.2 }); } else if (s.crop === 'curry') { for (let j = 0; j < 9; j++) g.leaf(0, 0.01, j * 0.012, 0.04, 0.016, rr(0, TAU), 0, c[2]); }
      else g.ell(0, 0.03, 0, s.crop === 'tomato' ? 0.03 : 0.012, s.crop === 'tomato' ? 0.028 : 0.012, s.crop === 'tomato' ? 0.03 : 0.05, fc, M.SHEET, 8); }, { mass: 0.08 }, false, true];
    const o = spawnObj(k, vadd(base, [rr(-0.15, 0.15), 0.05 * i, rr(-0.15, 0.15)]), rr(0, TAU)); o.d.ingr = c[4]; o.d.harvest = true; }
  say(`Picked ${c[0].toLowerCase()} · take it to the kitchen`); sndHit(1, 'soft', 'pick');
  if (s.crop === 'curry' || s.crop === 'chilli') s.grow = CROPS[s.crop][1] * 0.6; else { s.crop = null; s.grow = 0; } gardenSave();
}
canvas.addEventListener('pointerup', e => {
  if (BUILD.on || e.button > 0 || (grab && !grab.carry)) return; const r = canvas.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width, sy = (e.clientY - r.top) / r.height;
  if (drag && drag.moved > 6) return; const s = slotAt(sx, sy); if (!s) return;
  if (grab && grab.carry) { if (grab.o.name === 'o_can') { waterSlots(s.x, s.z, 0.5); e.stopImmediatePropagation(); } return; }
  e.stopImmediatePropagation();
  if (!s.crop) plantPicker(s); else if (stageOf(s) === 5) harvest(s);
  else say(`${CROPS[s.crop][0]}: ${STAGES[stageOf(s)].toLowerCase()} · ${s.water > 0 ? 'soil is wet' : 'needs water'}`);
}, true);
function waterSlots(x, z, R, quiet) { let n = 0; for (const s of GARDEN.slots) if (Math.hypot(s.x - x, s.z - z) < R) { s.water = 1; s.dry = 0; n++; } if (n && !quiet) { puff([x, GARDEN.slots[0] ? GARDEN.slots[0].y + 0.1 : 0, z], 4, 0.4); say('Watered'); } return n; }
// tipping the held watering can pours on the beds below its spout
const CANW = { w: 0, told: 0, q: -1, emptyT: 0 };
function canLevel(quiet) { const q = Math.ceil(CANW.w * 4); if (q !== CANW.q) { CANW.q = q; if (!quiet) say(q ? `Watering can: ${['', '¼', '½', '¾', 'full'][q]}` : 'The can is empty — fill it at the well'); } }
function canFill(src) { CANW.w = 1; CANW.q = 4; say(src ? `Can filled from the ${src} 💧` : 'Can filled 💧'); sndHit(0.5, 'soft', 'splash'); }
// tipping the held watering can pours on the beds below its spout (only while it has water)
function canPour(dt) { if (!grab || !grab.carry) { CANW.held = 0; return; } if (grab.o.name === 'o_can' && !CANW.held) { CANW.held = 1; CANW.q = -1; canLevel(); } const o = grab.o, b = o.body, up = qrot(b.quaternion, [0, 1, 0]);
  if (o.name === 'wellbucket') { if (o.full && up[1] < 0.3) { const p = [b.position.x, b.position.y, b.position.z]; puff([p[0], p[1] - 0.2, p[2]], 6, 0.5); o.full = false; say(waterSlots(p[0], p[2], 0.7, true) ? 'Splash! The bed is watered' : 'Splash! (tip it over a garden bed to water it)'); } return; }
  if (o.name !== 'o_can') return;
  const wb = byName.wellbucket; if (wb && wb.full && CANW.w < 0.99) { const q = wb.body.position; if (Math.hypot(q.x - b.position.x, q.z - b.position.z) < 0.55 && q.y > b.position.y - 0.1 && q.y < b.position.y + 1.2) { wb.full = false; canFill('well bucket'); } }
  if (up[1] > 0.55) return;
  if (CANW.w <= 0) { if ((CANW.emptyT -= dt) < 0) { CANW.emptyT = 3; say('The can is empty — crank the well bucket up and fill it'); } return; }
  CANW.w = Math.max(0, CANW.w - dt / 9); canLevel();
  const sp = vadd([b.position.x, b.position.y, b.position.z], qrot(b.quaternion, [0.25, 0.1, 0])); if ((GARDEN.pourT = (GARDEN.pourT || 0) - dt) < 0) { GARDEN.pourT = 0.25; puff([sp[0], sp[1] - 0.1, sp[2]], 2, 0.2); if (waterSlots(sp[0], sp[2], 0.35, true) && !GARDEN.toldPour) { GARDEN.toldPour = 1; say('Watering the bed'); } } }
RESET_HOOKS.push(pick => { if (pick) return; for (const s of GARDEN.slots) { s.crop = null; s.grow = 0; s.water = 0; s.dry = 0; } gardenSave(); });
window.__B = { CANW, canFill, BUILD, CAT, spawnObj, act, buildUndo, buildRedo, setBuild, GARDEN, CROPS, harvest, stageOf, waterSlots, buildHit };
