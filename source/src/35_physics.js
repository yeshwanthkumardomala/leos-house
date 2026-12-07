// ---------- Movement feel, real-world object physics, catching, breaking, holding and moving ----------
// ===== Pack 1: movement feel =====
const MOVE = { vx: 0, vz: 0, acc: 11, dec: 9, air: 2.4, coyote: 0, buf: 0, jHeld: false, inJump: false, cut: false, dip: 0, bob: 0, ph: 0, lastVy: 0, stumble: 0, wade: false, carryK: 1, roll: 0, lastYaw: 0, stepN: 0 };
if (S.bob == null) S.bob = true;
function moveSlope(fx, fz) { if (!fx && !fz) return 1; const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), dx = sy * fz + cy * fx, dz = -cy * fz + sy * fx, l = Math.hypot(dx, dz) || 1;
  const x = PL.p[0], z = PL.p[2], g = TH(x, z); if (Math.abs(PL.p[1] - g) > 0.15) return 1;   // only on open ground, not floors and stairs
  const s = (TH(x + dx / l * 0.4, z + dz / l * 0.4) - g) / 0.4, bike = TRAVEL.fn === bikeRide; return clamp(1 - s * (bike ? 1.4 : 0.9), bike ? 0.45 : 0.6, bike ? 1.45 : 1.18); }
function surfaceAt() { const x = PL.p[0], y = PL.p[1], z = PL.p[2], g = TH(x, z);
  if (MOVE.wade) return 'water'; if (Math.abs(y - g) > 0.12) return 'wood';                 // floors, stairs, verandas
  if (Math.abs(x) < 3.8 && Math.abs(z) < 3.8) return 'stone'; return (L.rain || 0) > 0.35 ? 'mud' : 'grass'; }
function stepSound(v = 1) { const ctx = AUD.ctx; if (!ctx || !S.sound) return; const kind = surfaceAt(), t = ctx.currentTime, quiet = PL.h < 1.5 ? 0.4 : 1, vol = 0.05 * v * quiet;
  const src = ctx.createBufferSource(); src.buffer = AUD.noise; const f = ctx.createBiquadFilter(), g = ctx.createGain(); src.connect(f); f.connect(g); g.connect(AUD.master);
  let dur = 0.07; if (kind === 'wood') { f.type = 'lowpass'; f.frequency.value = 520; tone(95 + Math.random() * 35, vol * 0.9, 0.07); }
  else if (kind === 'stone') { f.type = 'bandpass'; f.frequency.value = 2300 + Math.random() * 500; f.Q.value = 2; dur = 0.04; }
  else if (kind === 'grass') { f.type = 'highpass'; f.frequency.value = 2600; dur = 0.11; }
  else if (kind === 'mud') { f.type = 'lowpass'; f.frequency.value = 700; dur = 0.13; }
  else { f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.8; dur = 0.22; }
  g.gain.setValueAtTime(vol * (kind === 'grass' ? 0.7 : 1.1), t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); src.start(t, Math.random()); src.stop(t + dur + 0.02); }
function moveFeel(dt, vx, vz, wasGround) {
  const sp = Math.hypot(vx, vz), sN = typeof streamNear === 'function' ? streamNear(PL.p[0], PL.p[2]) : null;
  MOVE.wade = !!(sN && sN.d < STREAM.w * 0.5 && PL.p[1] - TH(PL.p[0], PL.p[2]) < 0.3);
  MOVE.carryK = grab && grab.carry ? clamp(1 - (grab.o.body.mass - 2) * 0.03, 0.55, 1) : DRAG.on ? 0.45 : 1;
  PL.accK = TRAVEL.fn === bikeRide ? 0.32 : 1;
  MOVE.dip *= Math.exp(-dt * 6); MOVE.stumble = Math.max(0, MOVE.stumble - dt);
  // stride rhythm: footsteps every step, gentle head bob and lean in first person
  if (PL.ground && sp > 0.25 && !TRAVEL.fn) { const prev = Math.floor(MOVE.ph / PI); MOVE.ph += sp * dt / 0.72 * PI; if (Math.floor(MOVE.ph / PI) !== prev) stepSound(clamp(sp / 2.2, 0.5, 1.6)); }
  const fp = camMode === 'walk' && !TP.on && !AD.on && !CINE.driving && !TRAVEL.fn && S.bob && !TC.dir;
  const bobT = fp && PL.ground && sp > 0.3 ? -Math.abs(Math.sin(MOVE.ph)) * 0.032 * Math.min(1, sp / 3) + 0.016 * Math.min(1, sp / 3) : 0; MOVE.bob += (bobT - MOVE.bob) * Math.min(1, dt * 12);
  let dy = cam.yaw - MOVE.lastYaw; while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU; MOVE.lastYaw = cam.yaw;
  const rollT = fp ? clamp(-dy / Math.max(dt, 1e-3) * 0.012 * Math.min(1, sp / 2.5), -0.035, 0.035) + Math.sin(MOVE.ph) * 0.006 * Math.min(1, sp / 3) : 0;
  MOVE.roll += (rollT - MOVE.roll) * Math.min(1, dt * 6); if (camMode === 'walk' && !CINE.driving && !AD.on) cam.roll = MOVE.roll;
  if (MOVE.wade && sp > 0.4 && Math.random() < dt * 3) splash(PL.p[0], PL.p[2]);
  physPlayerPush(dt, vx, vz);
}
// ===== Pack 2: materials, tunnelling, pushing, wind, catching, breaking =====
const PMAT = { // grip against floors (f), bounce (r), sound, air drag, break threshold (m/s), fragment colour
  wood: { f: 0.62, r: 0.32, snd: 'wood', drag: 0.08 }, metal: { f: 0.38, r: 0.45, snd: 'clang', drag: 0.05 }, rubber: { f: 0.8, r: 0.8, snd: 'soft', drag: 0.06 },
  cloth: { f: 0.9, r: 0.05, snd: 'soft', drag: 0.6 }, paper: { f: 0.7, r: 0.1, snd: 'soft', drag: 0.9 }, fruit: { f: 0.75, r: 0.12, snd: 'soft', drag: 0.08 },
  glass: { f: 0.45, r: 0.3, snd: 'clink', drag: 0.06, brk: 3.1, col: [0.72, 0.84, 0.84] }, ceramic: { f: 0.55, r: 0.28, snd: 'clink', drag: 0.06, brk: 3.5, col: [0.92, 0.89, 0.82] },
  clay: { f: 0.75, r: 0.12, snd: 'wood', drag: 0.06, brk: 4.4, col: [0.7, 0.36, 0.2] }, coconut: { f: 0.7, r: 0.25, snd: 'wood', drag: 0.06, brk: 6.2, col: [0.42, 0.26, 0.12] },
  stone: { f: 0.8, r: 0.15, snd: 'wood', drag: 0.04 } };
function matOf(o) { const n = o.name;
  if (/^ball/.test(n)) return 'rubber'; if (/coco\d|k_coconut/.test(n)) return 'coconut';
  if (/jar|lantern|wlamp|bottle|pickle(?!lid)|s_ink$|k_ljar$/.test(n) && !/lid/.test(n)) return 'glass';
  if (/plate|cup|teapot|vase|bowl|k_clay|chutbowl|cocobowl|fb_cups/.test(n)) return 'ceramic';
  if (/^pot\d|^upot|^fb_pot|^o_pot|waterpot|k_water|p_pot|h_pot/.test(n)) return 'clay';
  if (/brass|pan|tawa|kettle|bucket|o_can|milkcan|tiffin|lid|k_milk|cfilter|compass|turner|scraper|u_tub/.test(n)) return 'metal';
  if (/mango|jack|garlic|chilli|onion|potato|veg|laddoo|idli|batter/.test(n)) return 'fruit';
  if (/paper|map|^a_map|runner|s_open|openbook/.test(n)) return 'paper';
  if (SOFTS.has(n) || /cush|pillow|hat|scarf|coat|rug|sack|mattress|hay|backpack|hamper|basket/.test(n)) return 'cloth';
  if (/rock|u_stone|ammi|mortar/.test(n)) return 'stone'; return 'wood'; }
const STATICM = new CANNON.Material('static'); STATICM.friction = -1; STATICM.restitution = 1; const CMAT = {};
for (const k in PMAT) { const m = new CANNON.Material(k); m.friction = -1; m.restitution = PMAT[k].r; CMAT[k] = m; world.addContactMaterial(new CANNON.ContactMaterial(m, STATICM, { friction: PMAT[k].f, restitution: PMAT[k].r })); }
{ const ks = Object.keys(PMAT); for (let i = 0; i < ks.length; i++) for (let j = i; j < ks.length; j++) world.addContactMaterial(new CANNON.ContactMaterial(CMAT[ks[i]], CMAT[ks[j]], { friction: Math.sqrt(PMAT[ks[i]].f * PMAT[ks[j]].f), restitution: PMAT[ks[i]].r * PMAT[ks[j]].r })); }
function physAssign() { for (const b of world.bodies) if (b.type === Body.STATIC && (!b.material || b.material.name === 'def')) b.material = STATICM;
  for (const o of objs) { if (o.body.type !== Body.DYNAMIC || o.physK) continue; o.physK = matOf(o); const M = PMAT[o.physK]; if (!o.furn) { o.body.material = CMAT[o.physK]; if (!SOFTS.has(o.name)) o.sndKind = M.snd; }
    o.body.sleepSpeedLimit = 0.12; o.body.sleepTimeLimit = 0.5; if (o.small && M.drag > 0.3) o.body.linearDamping = Math.max(o.body.linearDamping, M.drag * 0.6);
    if (M.brk && o.small && !o.brkHook) { o.brkHook = true; o.body.addEventListener('collide', e => brkHit(o, e)); } } }
physAssign(); __READY.push(physAssign); RESET_HOOKS.push(() => { for (const o of objs) if (o.broken) brkRestore(o); fragClear(); });
// fast small things are traced along their path so they don't pass through walls, the whiteboard or the bin
const CCD_R = new CANNON.RaycastResult(), CCD_PREV = new Map();
PRESTEP.push(() => {
  for (const [b, p] of CCD_PREV) { const q = b.position, dx = q.x - p[0], dy = q.y - p[1], dz = q.z - p[2], L2 = dx * dx + dy * dy + dz * dz; if (L2 < 0.0004) continue;
    CCD_R.reset(); world.raycastClosest(new Vec3(p[0], p[1], p[2]), new Vec3(q.x, q.y, q.z), { skipBackfaces: false, collisionFilterMask: G.STATIC | G.FURN | G.DOOR }, CCD_R);
    if (CCD_R.hasHit && CCD_R.body !== b) { const n = CCD_R.hitNormalWorld, v = b.velocity, vn = v.x * n.x + v.y * n.y + v.z * n.z; const r = (PMAT[b.obj && b.obj.physK] || PMAT.wood).r;
      b.position.set(CCD_R.hitPointWorld.x + n.x * 0.06, CCD_R.hitPointWorld.y + n.y * 0.06, CCD_R.hitPointWorld.z + n.z * 0.06);
      if (vn < 0) { v.x -= (1 + r) * vn * n.x; v.y -= (1 + r) * vn * n.y; v.z -= (1 + r) * vn * n.z; v.scale(0.85, v); sndHit(Math.abs(vn) * 0.8, b.obj && b.obj.sndKind || 'wood', 'ccd'); if (b.obj && b.obj.brkHook) brkHit(b.obj, null, Math.abs(vn)); } } }
  CCD_PREV.clear();
  for (const o of objs) { const b = o.body; if (b.type !== Body.DYNAMIC || o.hidden || b.mass > 4 || b.sleepState === 2) continue; if (b.velocity.lengthSquared() > 36) CCD_PREV.set(b, [b.position.x, b.position.y, b.position.z]); }
  // air and wind: light things drift, outdoors the wind carries paper and cloth
  if (WIND.now > 0.05) { const wx = Math.cos(WIND.dir || 0.6), wz = Math.sin(WIND.dir || 0.6);
    for (const o of objs) { const b = o.body; if (b.type !== Body.DYNAMIC || o.hidden || b.mass > 0.6 || b.sleepState === 2 || !o.physK || PMAT[o.physK].drag < 0.3) continue; const p = b.position; if (Math.max(Math.abs(p.x), Math.abs(p.z)) < 9.4) continue;
      const k = WIND.now * PMAT[o.physK].drag * 0.9 * b.mass * (1 + Math.sin(performance.now() / 700 + p.x) * 0.5); b.applyForce(new Vec3(wx * k, k * 0.15, wz * k), b.position); } }
});
// Leo pushes light things he walks into, and leaning into furniture slides it
const PUSHT = new Map();
function physPlayerPush(dt, vx, vz) { const sp = Math.hypot(vx, vz); if (sp < 0.2 || camMode !== 'walk') { PUSHT.clear(); return; } const dx = vx / sp, dz = vz / sp;
  for (const o of objs) { const b = o.body; if (b.type !== Body.DYNAMIC || o.hidden || (grab && grab.o === o) || o.kind === 'part' || o.name === 'swing') continue;
    const p = b.position, rx = p.x - PL.p[0], rz = p.z - PL.p[2]; if (Math.abs(rx) > 1.6 || Math.abs(rz) > 1.6) continue;
    const ext = Math.max(o.max[0] - o.min[0], o.max[2] - o.min[2]) * 0.5, d = Math.hypot(rx, rz), base = p.y - (o.com[1] - o.min[1]); if (base > PL.p[1] + 0.9 || base + (o.max[1] - o.min[1]) < PL.p[1] + 0.02) continue;
    const along = (rx * dx + rz * dz) / (d || 1); if (along < 0.3) continue;
    if (!o.furn && b.mass < 12 && d < PL.r + Math.min(ext, 0.5) + 0.06) { const k = (/^ball/.test(o.name) ? 1.5 : 1.0) * sp * clamp(3 / (b.mass + 1), 0.2, 1.2); b.wakeUp();
      if (b.velocity.x * dx + b.velocity.z * dz < k) { b.velocity.x += dx * k * 0.6; b.velocity.z += dz * k * 0.6; if (b.velocity.y < 0.6 && b.mass < 1) b.velocity.y += 0.4 * k; } }
    else if ((o.furn || !o.small) && b.mass <= 80 && d < PL.r + ext + 0.12) { const t = (PUSHT.get(o) || 0) + dt; PUSHT.set(o, t);
      if (t > 0.3) { const v = Math.min(1.1, 38 / b.mass) * Math.min(1, sp / 1.5); b.wakeUp(); b.velocity.x = dx * v; b.velocity.z = dz * v; if (Math.random() < dt * 6) { creakLevel += 0.4; sndHit(1 + v, 'soft', 'scrape'); } } } }
}
// ---- catching: something flying or falling near you can be caught (click / Use / 🫴), slow ones are caught for you ----
const CATCH = { cand: null, streak: 0, thrown: new Map(), last: 0 }; if (S.autoCatch == null) S.autoCatch = true;
{ const ge = grabEnd; grabEnd = v => { if (v && grab) { CATCH.thrown.set(grab.o, performance.now()); grab.o.bounced = false; } ge(v); }; }
function catchFind() { CATCH.cand = null; if (grab || camMode !== 'walk' || TRAVEL.fn) return; const eye = TP.on || AD.on ? vadd(PL.p, [0, 1.1, 0]) : cam.pos; let best = null, bs = 1e9;
  for (const o of objs) { const b = o.body; if (b.type !== Body.DYNAMIC || o.hidden || !o.small || b.sleepState === 2 || b.mass > 3) continue; const v = b.velocity, sp = v.length(); if (sp < 1.4) continue;
    const p = b.position, r = [eye[0] - p.x, eye[1] - p.y, eye[2] - p.z], d = vlen(r); if (d > 1.9) continue; const appr = (r[0] * v.x + r[1] * v.y + r[2] * v.z) / (d * sp);
    if (appr < -0.2) continue; const s = d - appr; if (s < bs) { bs = s; best = { o, d, sp, appr }; } }
  CATCH.cand = best;
  if (best && S.autoCatch && best.d < 0.95 && best.sp < 7.5 && best.appr > 0.3 && performance.now() - (CATCH.thrown.get(best.o) || 0) > 600) catchNow(); }
function catchNow() { const c = CATCH.cand; if (!c) return false; const o = c.o, b = o.body, p = [b.position.x, b.position.y, b.position.z];
  const mine = performance.now() - (CATCH.thrown.get(o) || -1e9) < 6000 && o.bounced; if (c.sp > 9 && Math.random() < 0.5) { b.velocity.scale(-0.3, b.velocity); sndHit(3, 'soft', 'fumble'); toast('Fumbled!', 700); CATCH.streak = 0; return true; }
  grabStart(o, p, true); holdBegin(); b.velocity.scale(0.3, b.velocity); b.angularVelocity.scale(0.3, b.angularVelocity); sndHit(2.4, 'soft', 'catch');
  CATCH.streak = mine ? CATCH.streak + 1 : 0; toast(mine && CATCH.streak > 1 ? `🫴 Caught! ×${CATCH.streak} in a row` : '🫴 Caught ' + (o.label || '').toLowerCase(), 1100); CATCH.cand = null; return true; }
for (const o of objs) if (o.body.type === Body.DYNAMIC && o.small) o.body.addEventListener('collide', () => { o.bounced = true; });
canvas.addEventListener('pointerdown', e => { if (e.button !== 0 || camMode !== 'walk') return;
  if (DRAG.on) { e.stopImmediatePropagation(); dragEnd(); return; } if (!grab && CATCH.cand) { e.stopImmediatePropagation(); catchNow(); } }, true);
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'f' && !e.repeat && camMode === 'walk' && !grab && CATCH.cand && e.target.tagName !== 'INPUT') catchNow(); });
// ---- cracking and breaking: a knock rings, a hard hit cracks, a strong (or second) hit breaks it into pieces ----
if (S.breakOn == null) S.breakOn = true;
const FRAGS = []; let fragBox = null, fragBall = null;
function brkHit(o, e, vv) { if (!S.breakOn || o.broken || !started || (grab && grab.o === o)) return; const v = vv || Math.abs(e.contact.getImpactVelocityAlongNormal()); const M = PMAT[o.physK]; if (!M || !M.brk) return;
  if (performance.now() - (o.brkT || 0) < 120) return; o.brkT = performance.now();
  if (v > M.brk || (o.cracked && v > M.brk * 0.7)) brkBreak(o, v);
  else if (v > M.brk * 0.62 && !o.cracked) { o.cracked = true; o.tintC = [0.12, 0.08, 0.06, 0.22]; sndCrack(o.physK, 0.6); toast('Crack!', 600); } }
function sndCrack(k, v) { const ctx = AUD.ctx; if (!ctx || !S.sound) return; const t = ctx.currentTime, glassy = k === 'glass' || k === 'ceramic';
  for (let i = 0; i < (glassy ? 6 : 3); i++) { const d = Math.random() * 0.12; if (glassy) tone(2200 + Math.random() * 2800, 0.05 * v, 0.15 + Math.random() * 0.2); }
  const src = ctx.createBufferSource(); src.buffer = AUD.noise; const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = glassy ? 'highpass' : 'lowpass'; f.frequency.value = glassy ? 2500 : k === 'coconut' ? 500 : 900;
  src.connect(f); f.connect(g); g.connect(AUD.master); g.gain.setValueAtTime(0.25 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + (glassy ? 0.35 : 0.18)); src.start(t, Math.random()); src.stop(t + 0.4); }
function brkBreak(o, v) { const b = o.body, M = PMAT[o.physK], p = b.position, size = Math.max(o.max[0] - o.min[0], o.max[1] - o.min[1], o.max[2] - o.min[2]);
  o.broken = { mask: b.collisionFilterMask, group: b.collisionFilterGroup }; o.hidden = true; b.collisionFilterMask = 0; b.collisionFilterGroup = 0; b.velocity.set(0, 0, 0); b.sleep();
  sndCrack(o.physK, 1); puff([p.x, p.y, p.z], 16, 1.2);
  if (!fragBox) { const g = new GB(); g.box(0, 0, 0, 1, 1, 1, [1, 1, 1], 0); fragBox = buildMesh(gl, g); const h = new GB(); h.ell(0, 0, 0, 0.5, 0.5, 0.5, [1, 1, 1], 0, 10); fragBall = buildMesh(gl, h); }
  const coco = o.physK === 'coconut', n = coco ? 2 : clamp(Math.round(size * 28), 4, 9);
  for (let i = 0; i < n; i++) { const s = coco ? [size * 0.5, size * 0.28, size * 0.5] : [size * (0.18 + Math.random() * 0.22), size * (0.08 + Math.random() * 0.12), size * (0.14 + Math.random() * 0.2)];
    const fb = new Body({ mass: Math.max(0.02, b.mass / n), material: CMAT[o.physK], linearDamping: 0.1, angularDamping: 0.3, allowSleep: true, sleepSpeedLimit: 0.15, collisionFilterGroup: G.SMALL, collisionFilterMask: G.STATIC | G.FURN | G.SMALL });
    fb.addShape(new CANNON.Box(new Vec3(s[0] / 2, Math.max(0.006, s[1] / 2), s[2] / 2))); fb.position.set(p.x + (Math.random() - 0.5) * size * 0.4, p.y + Math.random() * size * 0.3 + 0.02, p.z + (Math.random() - 0.5) * size * 0.4);
    const sp = Math.min(3, v * 0.35); fb.velocity.set((Math.random() - 0.5) * sp, Math.random() * sp * 0.6, (Math.random() - 0.5) * sp); fb.angularVelocity.set(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3);
    world.addBody(fb); FRAGS.push({ b: fb, s, col: coco ? (i ? [0.95, 0.93, 0.88] : M.col) : M.col.map(c => c * (0.85 + Math.random() * 0.25)), t: 0, ball: coco }); }
  while (FRAGS.length > 90) { const f = FRAGS.shift(); world.removeBody(f.b); }
  toast(coco ? '🥥 Coconut cracked open!' : `💥 The ${(o.label || 'thing').toLowerCase()} broke — Reset brings it back`, 1600); }
function brkRestore(o) { const b = o.body; b.collisionFilterMask = o.broken.mask; b.collisionFilterGroup = o.broken.group; o.broken = null; o.hidden = false; o.cracked = false; o.tintC = null; b.wakeUp(); }
function fragClear() { for (const f of FRAGS) world.removeBody(f.b); FRAGS.length = 0; }
const FM = new Float32Array(16);
EXTRA_DRAW.push((prog, shadow) => { if (!FRAGS.length) return;
  for (const f of FRAGS) { const b = f.b; m4trs(FM, [b.position.x, b.position.y, b.position.z], b.quaternion, f.s, [0, 0, 0]); if (!shadow) prog.f('uTint', f.col[0], f.col[1], f.col[2], 1); drawMesh(prog, f.ball ? fragBall : fragBox, FM); }
  if (!shadow) prog.f('uTint', 0, 0, 0, 0); });
// ===== Pack 3: holding and moving like the real world =====
// grip points: buckets, cans, kettles and lanterns are carried by the handle and swing a little
const GRIPS = /bucket|wellbucket|o_can|milkcan|k_kettle$|lantern|basket|tiffin$|k_milkpan|u_tub/;
{ const tc0 = tryCarry; tryCarry = (sx, sy) => { tc0(sx, sy); if (grab && grab.carry && GRIPS.test(grab.o.name)) { const o = grab.o, b = o.body, l = [-o.com[0], o.max[1] - o.com[1] - 0.02, -o.com[2]], w = vadd([b.position.x, b.position.y, b.position.z], qrot(b.quaternion, l));
      grabStart(o, w, true); holdBegin(); HOLD.hangK = 0.3; } else HOLD.hangK = 1;
    if (!grab) dragTry(sx, sy); }; }
// heavy things can't be lifted: click them to drag or slide them along the floor
const DRAG = { on: false, y: 0, d: 1.2 };
function dragTry(sx, sy) { const h = pickAt(sx, sy, false); if (!h || !h.o || h.t > 2.6 || h.o.kind === 'part' || h.o.small || h.o.body.type !== Body.DYNAMIC || h.o.body.mass > 80 || h.o.name === 'swing' || /^step|^hay|^bench|o_bench|k_stove|l_fire|tub$/.test(h.o.name) && h.o.body.mass > 60) return;
  grabStart(h.o, h.hit, false); DRAG.on = true; DRAG.y = h.hit[1] - PL.p[1]; DRAG.d = clamp(Math.hypot(h.hit[0] - PL.p[0], h.hit[2] - PL.p[2]), 0.6, 1.6);
  toast(`Dragging the ${(h.o.label || '').toLowerCase()} · click again to let go`, 1600); }
function dragEnd() { DRAG.on = false; if (grab && !grab.carry) grabEnd(); }
function dragTick() { if (!DRAG.on) return; if (!grab || grab.carry || camMode !== 'walk') { DRAG.on = false; return; } const f = [Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)];
  const t = vadd(PL.p, vadd(vsc(f, DRAG.d), [0, DRAG.y, 0])); hand.position.set(t[0], t[1], t[2]); const b = grab.o.body; if (Math.hypot(b.position.x - PL.p[0], b.position.z - PL.p[2]) > 3.2) { dragEnd(); toast('Too heavy to keep up', 900); }
  const v = Math.hypot(b.velocity.x, b.velocity.z); if (v > 0.25 && Math.random() < 0.15) { creakLevel += 0.3; sndHit(1 + v, 'soft', 'scrape'); } }
// placing preview: a see-through ghost shows where the carried thing will land when you drop it
const GH = { on: false, m: new Float32Array(16) }, GH_R = new CANNON.RaycastResult();
function ghostTick() { GH.on = false; if (!grab || !grab.carry || camMode !== 'walk' || HOLD.drawing || CINE.busy) return; const o = grab.o, b = o.body; GH_R.reset();
  const bot = o.com[1] - o.min[1]; world.raycastClosest(new Vec3(b.position.x, b.position.y, b.position.z), new Vec3(b.position.x, b.position.y - 6, b.position.z), { skipBackfaces: true, collisionFilterMask: G.STATIC | G.FURN | G.DOOR | G.SMALL }, GH_R);
  if (!GH_R.hasHit || GH_R.body === b) return; const drop = b.position.y - bot - GH_R.hitPointWorld.y; if (drop < 0.08) return; GH.m.set(o.model); GH.m[13] -= drop; GH.on = true; }
EXTRA_DRAW.push((prog, shadow) => { if (shadow || !GH.on || !grab) return; prog.f('uGhost', 1); drawMesh(prog, grab.o.mesh, GH.m); prog.f('uGhost', 0); });
// throw arc: while charging a throw (hold T), dots show where it will fly
let arcBall = null; const ARC = [], AM = new Float32Array(16), ARC_R = new CANNON.RaycastResult();
function arcTick() { ARC.length = 0; if (!grab || !grab.carry || !HOLD.chargeOn) return; const o = grab.o, b = o.body, k = 0.35 + HOLD.charge * 1.15, f = camFwd(), m = clamp(Math.sqrt(1.5 / b.mass), 0.25, 1.2) * k;
  let p = [b.position.x, b.position.y, b.position.z], v = vadd(vsc(f, 6.5 * m), [0, 1.1 * m, 0]); const dt = 0.04;
  for (let i = 0; i < 45; i++) { const np = vadd(p, vsc(v, dt)); v[1] -= SIM.g * dt; ARC_R.reset(); world.raycastClosest(new Vec3(...p), new Vec3(...np), { skipBackfaces: true, collisionFilterMask: G.STATIC | G.FURN | G.DOOR }, ARC_R);
    if (ARC_R.hasHit) { ARC.push([ARC_R.hitPointWorld.x, ARC_R.hitPointWorld.y, ARC_R.hitPointWorld.z, 1]); break; } if (i % 2 === 1) ARC.push([...np, 0]); p = np; } }
EXTRA_DRAW.push((prog, shadow) => { if (shadow || !ARC.length) return; if (!arcBall) { const g = new GB(); g.ell(0, 0, 0, 0.5, 0.5, 0.5, [1, 1, 1], 0, 8); arcBall = buildMesh(gl, g); }
  prog.f('uTint', 1, 0.72, 0.3, 1); for (const a of ARC) { const s = a[3] ? 0.09 : 0.035; m4trs(AM, [a[0], a[1], a[2]], new CQ(), [s, a[3] ? 0.02 : s, s], [0, 0, 0]); drawMesh(prog, arcBall, AM); } prog.f('uTint', 0, 0, 0, 0); });
// shaking a held jar, can or bottle rattles
const SHK = { v: null };
function shakeTick(dt) { if (!grab || !grab.carry) { SHK.v = null; return; } const b = grab.o.body, v = [b.velocity.x, b.velocity.y, b.velocity.z]; if (SHK.v && dt > 0) { const a = vlen(vsub(v, SHK.v)) / dt; const k = grab.o.physK;
    if (a > 25 && Math.random() < 0.35 && (k === 'glass' || k === 'metal' || k === 'ceramic')) sndHit(1.2 + a * 0.02, k === 'metal' ? 'clang' : 'clink', 'shake'); } SHK.v = v; }
// bike: lean into turns
const BK = { yaw: 0, lean: 0 };
function bikeLeanTick(dt) { if (!BIKE.riding) { BK.lean *= 0.9; BK.yaw = BIKE.yaw; return; } let d = BIKE.yaw - BK.yaw; while (d > PI) d -= TAU; while (d < -PI) d += TAU; BK.yaw = BIKE.yaw;
  const sp = Math.hypot(MOVE.vx, MOVE.vz), t = clamp(d / Math.max(dt, 1e-3) * sp * 0.05, -0.32, 0.32); BK.lean += (t - BK.lean) * Math.min(1, dt * 5); }
// one tick per frame from update()
function physTick(dt) { catchFind(); dragTick(); ghostTick(); arcTick(); shakeTick(dt); bikeLeanTick(dt); }
// menu: breakables, auto-catch and head bob switches
{ const drop = $('menuDrop'); if (drop) { const mk = (id, label, key, msg) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; const sync = () => { b.innerHTML = `<span class="tx">${label}: ${S[key] ? 'on' : 'off'}</span><span class="ic">${label.split(' ')[0]}</span>`; b.classList.toggle('on', !!S[key]); };
    b.onclick = () => { S[key] = !S[key]; saveSettings(); sync(); toast(msg + (S[key] ? ' on' : ' off'), 1000); }; sync(); drop.appendChild(b); };
  mk('bBrk', '💥 Breakables', 'breakOn', 'Breakable things'); mk('bAutoC', '🫴 Auto-catch', 'autoCatch', 'Auto-catch'); mk('bBob', '🚶 Head bob', 'bob', 'Head bob'); } }
window.__PH = { PRESTEP, MOVE, PMAT, matOf, CATCH, catchNow, FRAGS, brkBreak, DRAG, GH, ARC, BK, physAssign };
