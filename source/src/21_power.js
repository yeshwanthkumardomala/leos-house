// ---------- water power, wind power and Leo's old bicycle ----------
// Bamboo pipes: a pipe whose open end sits in the stream, the pond, the well or under another running pipe carries water.
// Water pours out of the low end: it pushes wheels round, fills buckets (which get heavy) and rings bells.
Object.assign(CAT, {
  pipe: ['Bamboo pipe', 'Tinker', g => { g.cyl(-0.75, 0, 0, 0.045, 1.5, 8, [0.62, 0.56, 0.3], M.BAMBOO, { rz: -PI / 2 + 0.14, caps: false }); for (const x of [-0.4, 0.3]) g.cyl(x, -0.6, 0, 0.025, 0.62 - x * 0.12, 6, [0.5, 0.42, 0.25], M.BAMBOO); }, { shapes: [SB(0, -0.3, 0, 1.5, 0.6, 0.1)] }, true],
  pinwheel: ['Pinwheel', 'Tinker', g => { g.cyl(0, 0, 0, 0.012, 1.1, 6, [0.5, 0.4, 0.25], M.WOOD); }, { shapes: [SC(0, 0, 0, 0.02, 1.1)] }, true],
  windmill: ['Windmill', 'Tinker', g => { for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]) g.cyl(x, 0, z, 0.05, 3.2, 6, [0.4, 0.32, 0.22], M.WOOD, { rx: z * 0.12, rz: -x * 0.12 }); g.box(0, 3.2, 0, 0.5, 0.35, 0.5, [0.55, 0.4, 0.28], M.WOOD); g.cyl(0, 0, 0.5, 0.06, 0.6, 8, [0.5, 0.5, 0.52], M.METAL); }, { shapes: [SB(0, 1.7, 0, 0.9, 3.4, 0.9)] }, true],
});
const rotorMesh = { pin: (() => { const g = new GB(); for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = [[0.9, 0.2, 0.2], [0.95, 0.8, 0.2], [0.2, 0.5, 0.85], [0.3, 0.7, 0.3]][i]; g.tri([0, 0, 0], [Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0], [Math.cos(a + 0.9) * 0.12, Math.sin(a + 0.9) * 0.12, 0.03], c, M.PAINT); } return buildMesh(gl, g); })(),
  mill: (() => { const g = new GB(); for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.box(Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0, 1.6, 0.06, 0.04, [0.45, 0.35, 0.25], M.WOOD, { rz: a }); g.box(Math.cos(a) * 0.95 - Math.sin(a) * 0.12, Math.sin(a) * 0.95 + Math.cos(a) * 0.12, 0.02, 1.1, 0.3, 0.01, [0.88, 0.84, 0.74], M.SHEET, { rz: a }); } return buildMesh(gl, g); })() };
const POWER = { rot: new Map(), spray: [] };
const waterDisc = (() => { const g = new GB(); g.cyl(0, 0, 0, 1, 1, 16, [0.2, 0.35, 0.4], 34); return buildMesh(gl, g); })();
const pipeEnds = o => { const q = o.body.quaternion, p = originOf(o); return { inlet: vadd(p, qrot(q, [-1.47, 0.2, 0])), outlet: vadd(p, qrot(q, [0, 0, 0])) }; };
function isSource(p) {
  const s = streamNear(p[0], p[2]); if (s && s.d < STREAM.w / 2 + 1.2 && p[1] < s.y + 1.5) return true;
  if (Math.hypot(p[0] - POND.x, p[2] - POND.z) < POND.R + 1 && p[1] < POND.wy + 1.5 && pondOn()) return true;
  if (Math.hypot(p[0] - WELL.x, p[2] - WELL.z) < 1.3) return true;
  for (const o of objs) if (o.d.built === 'windmill' && POWER.rot.get(o) && POWER.rot.get(o).sp > 1.2 && vlen(vsub(p, vadd(originOf(o), [0, 0.2, 0]))) < 1.4) return true;   // the windmill pumps water
  return false;
}
const pondOn = () => !(typeof WORLDCFG !== 'undefined' && WORLDCFG.pond === false);
function powerTick(dt) {
  const pipes = objs.filter(o => o.d.built === 'pipe'); const fed = new Set();
  for (let pass = 0; pass < 4; pass++) for (const o of pipes) { if (fed.has(o)) continue; const e = pipeEnds(o);
    if (isSource(e.inlet) || pipes.some(q => fed.has(q) && vlen(vsub(pipeEnds(q).outlet, e.inlet)) < 0.55)) fed.add(o); }
  POWER.fed = fed;
  for (const o of fed) { const out = pipeEnds(o).outlet;
    for (const q of objs) { if (q.body.type !== Body.DYNAMIC || !q.inWorld || q === o) continue; const b = q.body, dx = b.position.x - out[0], dz = b.position.z - out[2], dy = out[1] - b.position.y;
      if (dy < -0.1 || dy > 2.2 || Math.hypot(dx, dz) > q.rad + 0.1) continue;
      const hitP = [out[0], b.position.y + (q.max[1] - q.com[1]), out[2]], F = 3.5;
      b.applyForce(new Vec3(0, -F, 0), new Vec3(hitP[0] - b.position.x, hitP[1] - b.position.y, hitP[2] - b.position.z)); b.wakeUp();
      if (q.d.built === 'tbucket') { q.water = Math.min(1, (q.water || 0) + dt * 0.12); b.mass = 0.8 + q.water * 9; b.updateMassProperties(); }
      if (q.d.built === 'bell' && Math.random() < dt * 2 && AUD.ctx && S.sound) tone(2350, 0.15, 1); }
    if (Math.random() < 0.6) POWER.spray.push({ p: out.slice(), v: [rr(-0.2, 0.2), -0.5, rr(-0.2, 0.2)], t: 0 });
    if (Math.random() < dt * 3) for (const s of GARDEN.slots) if (Math.hypot(s.x - out[0], s.z - out[2]) < 0.4) { s.water = 1; s.dry = 0; } }
  for (const s of POWER.spray) { s.t += dt; s.v[1] -= 9.8 * dt; s.p = vadd(s.p, vsc(s.v, dt)); } POWER.spray = POWER.spray.filter(s => s.t < 0.7).slice(-300);
  // wind turns the pinwheels and the windmill; a fast windmill lights its lamp and pumps water at its foot
  const w = WIND.now || S.wind;
  for (const o of objs) if (o.d.built === 'pinwheel' || o.d.built === 'windmill') { const r = POWER.rot.get(o) || { a: 0, sp: 0 }; const want = (o.d.built === 'pinwheel' ? 14 : 4) * w * (1 + 0.2 * Math.sin(performance.now() / 900));
    r.sp += (want - r.sp) * Math.min(1, dt * (o.d.built === 'pinwheel' ? 3 : 0.6)); r.a += r.sp * dt; POWER.rot.set(o, r);
    if (o.d.built === 'windmill') { o.lamp = r.sp > 1.2 ? [0, 3.0, 0.3] : null; o.d.lampK = Math.min(1, r.sp - 1.2); } }
}
const rM = m4(), sprayVB = gl.createBuffer(), sprayVAO = gl.createVertexArray(), sprayArr = new Float32Array(300 * 4);
gl.bindVertexArray(sprayVAO); gl.bindBuffer(gl.ARRAY_BUFFER, sprayVB); gl.bufferData(gl.ARRAY_BUFFER, sprayArr, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
EXTRA_DRAW.push((prog, shadow) => {
  for (const [o, r] of POWER.rot) { if (!objs.includes(o)) { POWER.rot.delete(o); continue; } const top = originOf(o), mill = o.d.built === 'windmill', yaw = qyaw(o.body.quaternion);
    const q = new CQ().setFromEuler(0, yaw, 0).mult(new CQ().setFromEuler(0, 0, r.a)); m4trs(rM, vadd(top, mill ? qrot(o.body.quaternion, [0, 3.25, 0.55]) : [0, 1.1, 0]), q, [1, 1, 1], [0, 0, 0]); drawMesh(prog, mill ? rotorMesh.mill : rotorMesh.pin, rM); }
  // water in the tinker buckets
  if (!shadow) for (const o of objs) if (o.d.built === 'tbucket' && o.water > 0.03) { const p = worldPt(o, [0, 0.02 + o.water * 0.18, 0]); m4trs(rM, p, o.body.quaternion, [0.12, 0.005, 0.12], [0, 0, 0]); drawMesh(prog, waterDisc, rM); }
});
function drawSprayPts(W, H) { const n = Math.min(300, POWER.spray.length); if (!n) return; for (let i = 0; i < n; i++) { const s = POWER.spray[i]; sprayArr.set([s.p[0], s.p[1], s.p[2], 0.3 + s.t], i * 4); }
  gl.bindBuffer(gl.ARRAY_BUFFER, sprayVB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprayArr.subarray(0, n * 4)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  progPt.use().m('uVP', VIEW.vp).f('uRes', W * 0.5, H * 0.5).f('uLogK', LOGK).v3('uCol', vadd(sc3(L.sky, 0.5), sc3(L.sunC, 0.05))); gl.bindVertexArray(sprayVAO); gl.drawArrays(gl.POINTS, 0, n); gl.depthMask(true); gl.disable(gl.BLEND); }
// ---- Leo's old bicycle: find its missing parts, fit them, then ride the trails ----
const BIKE = { pos: [SHED.x0 - 1.2, GY, (SHED.z0 + SHED.z1) / 2], yaw: 0.3, parts: { frame: true }, riding: false, pedal: 0 };
const BIKE_PARTS = { chain: 'Bicycle chain', fwheel: 'Front wheel', rwheel: 'Back wheel', seat: 'Bicycle seat', bell: 'Bicycle bell', basket: 'Front basket' };
try { const s = store.get('bike1'); if (s) Object.assign(BIKE.parts, s); } catch (e) { }
const bikeWheel = g => { g.cyl(0, -0.015, 0, 0.33, 0.03, 24, [0.12, 0.12, 0.13], M.RUBBER || M.PAINT, { rx: PI / 2, caps: false }); for (let i = 0; i < 12; i++) g.box(0, 0, 0, 0.62, 0.006, 0.006, [0.7, 0.7, 0.72], M.METAL, { rz: i * PI / 12 }); g.cyl(0, -0.03, 0, 0.03, 0.06, 8, [0.6, 0.6, 0.62], M.METAL, { rx: PI / 2 }); };
const BIKE_MESH = {
  frame: (() => { const g = new GB(), c = [0.12, 0.25, 0.4], tb = (a, b) => { const d = vsub(b, a), L = vlen(d); g.cyl(a[0], a[1], a[2], 0.018, L, 8, c, M.PAINT, { rz: -Math.atan2(d[0], d[1]) }); };
    tb([-0.5, 0.35, 0], [-0.05, 0.38, 0]); tb([-0.05, 0.38, 0], [0.38, 0.8, 0]); tb([-0.5, 0.35, 0], [-0.15, 0.82, 0]); tb([-0.15, 0.82, 0], [0.38, 0.8, 0]); tb([-0.05, 0.38, 0], [-0.15, 0.82, 0]); tb([0.5, 0.35, 0], [0.38, 0.8, 0]);
    tb([0.38, 0.8, 0], [0.42, 1.0, 0]); g.box(0.42, 1.0, 0, 0.05, 0.03, 0.55, [0.2, 0.2, 0.22], M.METAL); return buildMesh(gl, g); })(),
  fwheel: (() => { const g = new GB(); g.push(0.5, 0.35, 0, 0, 0, 0); bikeWheel(g); g.pop(); return buildMesh(gl, g); })(),
  rwheel: (() => { const g = new GB(); g.push(-0.5, 0.35, 0, 0, 0, 0); bikeWheel(g); g.pop(); return buildMesh(gl, g); })(),
  chain: (() => { const g = new GB(); g.box(-0.27, 0.36, 0.05, 0.46, 0.012, 0.012, [0.3, 0.3, 0.3], M.METAL); g.box(-0.27, 0.32, 0.05, 0.46, 0.012, 0.012, [0.3, 0.3, 0.3], M.METAL); g.cyl(-0.05, 0.34, 0.04, 0.09, 0.02, 14, [0.4, 0.4, 0.42], M.METAL, { rx: PI / 2 }); return buildMesh(gl, g); })(),
  seat: (() => { const g = new GB(); g.cyl(-0.15, 0.82, 0, 0.012, 0.1, 6, [0.5, 0.5, 0.5], M.METAL); g.ell(-0.13, 0.94, 0, 0.13, 0.035, 0.07, [0.2, 0.12, 0.08], M.LEATHER || M.PAINT, 10); return buildMesh(gl, g); })(),
  bell: (() => { const g = new GB(); g.cyl(0.42, 1.02, 0.18, 0.03, 0.025, 10, [0.85, 0.7, 0.25], M.METAL, { r2: 0.015 }); return buildMesh(gl, g); })(),
  basket: (() => { const g = new GB(); g.push(0.6, 0.78, 0, 0, 0, 0); basketG(g, 0.15, 0.17); g.pop(); return buildMesh(gl, g); })(),
};
// the missing parts, scattered round the shed, the back garden and the mill
const BIKE_SPOTS = { chain: [SHED.x0 + 1.2, GY + 0.05, SHED.z0 + 0.8], fwheel: [SHED.x1 - 1, GY + 0.05, SHED.z1 - 0.8], seat: [6, GY + 0.3, -12.3], bell: [MILL.x - 3, null, MILL.z + 3], basket: [-4.5, GY + 0.05, 6.5], rwheel: [SHED.x0 + 2.5, GY + 0.05, SHED.z1 - 0.6] };
for (const k in BIKE_PARTS) { if (BIKE.parts[k]) continue; const p = BIKE_SPOTS[k].slice(); if (p[1] === null) p[1] = TH(p[0], p[2]) + 0.05;
  if (!CAT['bk_' + k]) CAT['bk_' + k] = [BIKE_PARTS[k], 'Bike', g => { const m = { chain: () => { for (let i = 0; i < 14; i++) g.box(i * 0.03 - 0.2, 0.01, 0, 0.025, 0.012, 0.015, [0.3, 0.3, 0.3], M.METAL); }, fwheel: () => { g.push(0, 0.33, 0, 0, 0, 0); bikeWheel(g); g.pop(); }, rwheel: () => { g.push(0, 0.33, 0, 0, 0, 0); bikeWheel(g); g.pop(); },
    seat: () => g.ell(0, 0.04, 0, 0.13, 0.035, 0.07, [0.2, 0.12, 0.08], M.PAINT, 10), bell: () => g.cyl(0, 0, 0, 0.03, 0.025, 10, [0.85, 0.7, 0.25], M.METAL, { r2: 0.015 }), basket: () => basketG(g, 0.15, 0.17) }; m[k](); }, { mass: k.includes('wheel') ? 1.5 : 0.5, shapes: k.includes('wheel') ? [SB(0, 0.33, 0, 0.66, 0.66, 0.06)] : undefined }, false, true];
  const o = spawnObj('bk_' + k, p, rr(0, TAU)); o.d.bikePart = k; o.d.harvest = true; }
const bM = m4();
EXTRA_DRAW.push((prog, shadow) => { if (Math.hypot(BIKE.pos[0] - cam.pos[0], BIKE.pos[2] - cam.pos[2]) > (shadow ? 14 : 60)) return;
  const q = qFromYaw(BIKE.yaw), lean = BIKE.riding ? Math.sin(BIKE.pedal * 0.5) * 0.03 + BK.lean : (BIKE.parts.fwheel && BIKE.parts.rwheel ? 0 : 0.25), qq = new CQ(q.x, q.y, q.z, q.w).mult(new CQ().setFromEuler(lean, 0, 0));
  m4trs(bM, BIKE.pos, qq, [1, 1, 1], [0, 0, 0]); drawMesh(prog, BIKE_MESH.frame, bM); for (const k in BIKE_PARTS) if (BIKE.parts[k]) drawMesh(prog, BIKE_MESH[k], bM); });
const bikeDone = () => Object.keys(BIKE_PARTS).every(k => BIKE.parts[k]);
function bikeTick(dt) {
  // fitting a part: carry it to the bicycle
  if (grab && grab.carry && grab.o.d.bikePart && Math.hypot(grab.o.body.position.x - BIKE.pos[0], grab.o.body.position.z - BIKE.pos[2]) < 1.1) {
    const k = grab.o.d.bikePart; BIKE.parts[k] = true; unspawn(grab.o); $('bThrow').hidden = true; sndHit(1.5, 'clink', 'bike'); try { store.set('bike1', BIKE.parts); } catch (e) { }
    const left = Object.keys(BIKE_PARTS).filter(q => !BIKE.parts[q]).map(q => BIKE_PARTS[q].toLowerCase());
    toast(left.length ? `${BIKE_PARTS[k]} fitted · still missing: ${left.join(', ')}` : '🚲 The bicycle is fixed! Walk up to it and press Enter (or tap 🚲) to ride', 3200); }
  const near = camMode === 'walk' && !BIKE.riding && Math.hypot(PL.p[0] - BIKE.pos[0], PL.p[2] - BIKE.pos[2]) < 1.8;
  $('bBike').hidden = !(near || BIKE.riding);
  if (near && !BIKE.told) { BIKE.told = true; toast(bikeDone() ? 'Press Enter (or tap 🚲) to ride' : `Leo's old bicycle · missing: ${Object.keys(BIKE_PARTS).filter(q => !BIKE.parts[q]).map(q => BIKE_PARTS[q].toLowerCase()).join(', ')}`, 2600); }
  if (!near) BIKE.told = false;
}
function bikeToggle() {
  if (BIKE.riding) { BIKE.riding = false; TRAVEL.fn = null; PL.slow = 1; toast('Off the bike', 900); return; }
  if (!bikeDone()) { toast('It still needs: ' + Object.keys(BIKE_PARTS).filter(q => !BIKE.parts[q]).map(q => BIKE_PARTS[q].toLowerCase()).join(', '), 2000); return; }
  BIKE.riding = true; TRAVEL.fn = bikeRide; cam.yaw = -BIKE.yaw + PI / 2; toast('Riding! W pedals · A/D steer · Space gets off · R rings the bell', 2600);
}
function bikeRide(dt, fx, fz, jump) {
  if (jump) { bikeToggle(); return; }
  cam.yaw += fx * dt * 1.4; PL.slow = 2.8 * Math.max(0, fz); walkUpdate(dt, 0, Math.max(0, fz), false, false, false); PL.slow = 1;
  BIKE.pedal += fz * dt * 8; BIKE.pos = [PL.p[0], PL.p[1], PL.p[2]]; BIKE.yaw = -cam.yaw + PI / 2;
  cam.pos[1] -= 0.2; if (keys.has('r') && (BIKE.ringT = (BIKE.ringT || 0) - dt) < 0 && AUD.ctx && S.sound) { BIKE.ringT = 0.4; tone(2600, 0.25, 0.6); tone(3100, 0.2, 0.5); }
}
{ const b = document.createElement('button'); b.id = 'bBike'; b.type = 'button'; b.textContent = '🚲'; b.hidden = true; b.title = 'Ride the bicycle (Enter)';
  b.style.cssText = 'position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:7;font-size:24px;padding:8px 12px;border-radius:12px';
  b.onclick = bikeToggle; document.body.appendChild(b); }
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.repeat) return; if (e.key === 'Enter' && !e.shiftKey && !$('bBike').hidden) bikeToggle(); });
RESET_HOOKS.push(pick => { if (pick) return; BIKE.parts = { frame: true }; try { store.set('bike1', BIKE.parts); } catch (e) { } });
