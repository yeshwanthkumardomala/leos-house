// ---------- walking: a body with gravity that climbs stairs and is stopped by walls and furniture ----------
const PL = { p: [0, 0, 0], vy: 0, ground: true, eye: 1.55, r: 0.22, h: 1.72, step: 0.38, eyeH: 1.55 };
let camMode = 'walk'; // 'walk' | 'fly'
const SB_AABB = STATIC_BOXES.map(b => [b[0] - b[3] / 2, b[1] - b[4] / 2, b[2] - b[5] / 2, b[0] + b[3] / 2, b[1] + b[4] / 2, b[2] + b[5] / 2]);
function groundAt(x, z, maxY) {
  let g = TH(x, z); if (g > maxY) g = -1e9;
  for (const b of SB_AABB) {
    if (b[4] > maxY || b[4] <= g) continue;
    if (x < b[0] - 0.06 || x > b[3] + 0.06 || z < b[2] - 0.06 || z > b[5] + 0.06) continue;
    g = b[4];
  }
  return g;
}
function circleBox(p, x0, z0, x1, z1, r) { // push circle (p.x,p.z) out of an xz rectangle; returns true if moved
  const cx = clamp(p[0], x0, x1), cz = clamp(p[2], z0, z1); const dx = p[0] - cx, dz = p[2] - cz, d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 > 1e-10) { const d = Math.sqrt(d2), k = (r - d) / d; p[0] += dx * k; p[2] += dz * k; }
  else { const pen = [p[0] - x0 + r, x1 - p[0] + r, p[2] - z0 + r, z1 - p[2] + r], mi = pen.indexOf(Math.min(...pen));
    if (mi === 0) p[0] = x0 - r; else if (mi === 1) p[0] = x1 + r; else if (mi === 2) p[2] = z0 - r; else p[2] = z1 + r; }
  return true;
}
function pushOut(p) {
  const y0 = p[1] + PL.step, y1 = p[1] + PL.h, r = PL.r;
  for (const b of SB_AABB) {
    if (b[4] <= y0 || b[1] >= y1) continue;
    if (p[0] < b[0] - 1 || p[0] > b[3] + 1 || p[2] < b[2] - 1 || p[2] > b[5] + 1) continue;
    circleBox(p, b[0], b[2], b[3], b[5], r);
  }
  for (const o of objs) { // furniture, doors, big things
    if (!(o.furn || o.kind === 'part' || (o.solid && !o.small)) || o.name === 'swing') continue;
    const b = o.body; if (Math.abs(b.position.x - p[0]) > 3 || Math.abs(b.position.z - p[2]) > 3) continue;
    const base = b.position.y - o.com[1];
    if (base + o.max[1] <= y0 || base + o.min[1] >= y1) continue;
    const l = toLocal(o, [p[0], b.position.y, p[2]]), lp = [l[0], 0, l[2]];
    if (circleBox(lp, o.min[0], o.min[2], o.max[0], o.max[2], r)) {
      const w = vadd([b.position.x, b.position.y, b.position.z], qrot(b.quaternion, vsub([lp[0], l[1], lp[2]], o.com))); p[0] = w[0]; p[2] = w[2];
    }
  }
}
function ceilingAt(p) { // lowest thing above the head
  let c = 1e9; const top = p[1] + PL.step + 0.05;
  for (const b of SB_AABB) { if (b[1] < top || b[1] > c) continue; if (p[0] < b[0] - PL.r * 0.5 || p[0] > b[3] + PL.r * 0.5 || p[2] < b[2] - PL.r * 0.5 || p[2] > b[5] + PL.r * 0.5) continue; c = b[1]; }
  return c;
}
function walkTo(p) { // place the walker under an eye position
  PL.p = [p[0], 0, p[2]]; PL.p[1] = groundAt(p[0], p[2], p[1] - PL.eyeH + PL.step + 0.2); PL.vy = 0; PL.ground = true; PL.eye = p[1];
}
const underRoof = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < HS + 0.6 && Math.max(Math.abs(x), Math.abs(z)) > CY - 0.4;
function roofBlocks(p) { return underRoof(p[0], p[2]) && p[1] > FL[1] + 0.5 && roofH(p[0], p[2]) < p[1] + 1.45; }
function walkUpdate(dt, fx, fz, jump, run, crouch) {
  { const wantH = crouch ? 1.1 : 1.72; if (wantH > PL.h) { let c = ceilingAt(PL.p); if (underRoof(PL.p[0], PL.p[2]) && PL.p[1] > FL[1] + 0.5) c = Math.min(c, roofH(PL.p[0], PL.p[2]) - 0.08); if (PL.p[1] + wantH < c) PL.h = wantH; } else PL.h = wantH;
    PL.eyeH = PL.h < 1.5 ? 0.98 : 1.55; }
  // smooth speed-up / slow-down, slope feel, air steering, wading (MOVE in 35_physics.js)
  const sp = S.speed * (run ? 2.1 : 1) * (PL.h < 1.5 ? 0.5 : 1) * (PL.slow || 1) * moveSlope(fx, fz) * (MOVE.wade ? 0.6 : 1) * (MOVE.carryK || 1), sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  const tx = (sy * fz + cy * fx) * sp, tz = (-cy * fz + sy * fx) * sp, wasGround = PL.ground;
  const want = Math.hypot(tx, tz), rate = !PL.ground ? MOVE.air : want > Math.hypot(MOVE.vx, MOVE.vz) ? MOVE.acc * (PL.accK || 1) : MOVE.dec * (PL.accK || 1), kk = 1 - Math.exp(-dt * rate);
  MOVE.vx += (tx - MOVE.vx) * kk; MOVE.vz += (tz - MOVE.vz) * kk; if (Math.hypot(MOVE.vx, MOVE.vz) < 0.02 && !want) MOVE.vx = MOVE.vz = 0;
  const vx = MOVE.vx, vz = MOVE.vz;
  const n = Math.max(1, Math.ceil(Math.hypot(vx, vz) * dt / 0.06));
  for (let i = 0; i < n; i++) {
    const ox = PL.p[0], oz = PL.p[2];
    PL.p[0] += vx * dt / n; PL.p[2] += vz * dt / n; pushOut(PL.p);
    if (roofBlocks(PL.p) || TH(PL.p[0], PL.p[2]) > PL.p[1] + PL.step) { PL.p[0] = ox; PL.p[2] = oz; }
    const g = groundAt(PL.p[0], PL.p[2], PL.p[1] + PL.step);
    if (g > PL.p[1]) { PL.p[1] = g; PL.vy = 0; PL.ground = true; }
  }
  const g = groundAt(PL.p[0], PL.p[2], PL.p[1] + 0.02);
  if (wasGround && PL.vy <= 0 && PL.p[1] - g < 0.42 && PL.p[1] > g) { PL.p[1] = g; } // stick to stairs going down
  if (PL.p[1] > g + 0.001) { PL.vy -= SIM.g * dt; if (SIM.g < 0.5) PL.vy *= Math.exp(-dt * 0.8); PL.p[1] += PL.vy * dt; if (PL.p[1] <= g) { PL.p[1] = g; PL.vy = 0; PL.ground = true; } else PL.ground = false; }
  else { PL.ground = true; PL.vy = 0; }
  // jumps: a short grace after leaving an edge, a buffered press before landing, tap = hop, hold = higher
  if (PL.ground) MOVE.coyote = 0.12; else MOVE.coyote -= dt; if (jump && !MOVE.jHeld) MOVE.buf = 0.14; else MOVE.buf -= dt;
  if (MOVE.buf > 0 && MOVE.coyote > 0 && !MOVE.inJump) { PL.vy = 4.6; PL.p[1] += 0.02; PL.ground = false; MOVE.coyote = 0; MOVE.buf = 0; MOVE.inJump = true; MOVE.cut = false; }
  if (MOVE.inJump && !jump && PL.vy > 1 && !MOVE.cut) { PL.vy *= 0.55; MOVE.cut = true; } MOVE.jHeld = jump;
  if (!wasGround && PL.ground) { MOVE.inJump = false; const fall = -MOVE.lastVy; if (fall > 2.5) { MOVE.dip = Math.min(0.32, fall * 0.035); stepSound(Math.min(1.6, fall * 0.25)); if (fall > 7.5) { MOVE.stumble = 0.5; toast('Oof!', 700); } } }
  MOVE.lastVy = PL.vy;
  let ceil = ceilingAt(PL.p); if (underRoof(PL.p[0], PL.p[2]) && PL.p[1] > FL[1] + 0.5) ceil = Math.min(ceil, roofH(PL.p[0], PL.p[2]) - 0.08);
  if (PL.p[1] + PL.h > ceil) { PL.p[1] = Math.max(g, ceil - PL.h); if (PL.vy > 0) PL.vy = 0; }
  PL.p[0] = clamp(PL.p[0], -1200, 1200); PL.p[2] = clamp(PL.p[2], -1200, 1200);
  if (PL.p[1] < TH(PL.p[0], PL.p[2]) - 5) walkTo([0, 2, 12]);
  PL.eye = Math.min(lerp(PL.eye, PL.p[1] + PL.eyeH, 1 - Math.exp(-dt * 16)), ceil - 0.12);
  moveFeel(dt, vx, vz, wasGround);
  cam.pos = [PL.p[0], PL.eye - MOVE.dip + MOVE.bob, PL.p[2]];
}
function whereAmI(p) {
  const lvl = p[1] > FL[2] - 0.3 && p[2] < -GR + 0.1 ? 2 : p[1] > FL[1] - 0.3 ? 1 : 0, FLOORS = ['Ground floor', 'First floor', 'Attic'];
  if (Math.abs(p[0]) > HS + 0.2 || Math.abs(p[2]) > HS + 0.2) {
    for (const a of AREAS) if (a.lvl === 0 && p[0] >= a.x0 && p[0] <= a.x1 && p[2] >= a.z0 && p[2] <= a.z1 && (a.out || p[1] < 4) && (!a.test || a.test(p[0], p[2]))) return a.n;
    return p[1] > 12 ? 'Above the house' : 'Outside';
  }
  if (Math.abs(p[0]) < CY && Math.abs(p[2]) < CY && lvl > 0 && p[1] > FL[1] + 0.2) return 'Above the courtyard';
  for (const a of AREAS) if (!a.out && a.lvl === lvl && p[0] >= a.x0 && p[0] <= a.x1 && p[2] >= a.z0 && p[2] <= a.z1) return a.n + ' · ' + FLOORS[lvl] + ' · ' + areaSize(a);
  return FLOORS[lvl];
}

const areaSize = a => a.n === 'Courtyard walkway' ? '2 m wide' : a.n === 'Gallery' ? '2 m wide' : a.n === 'Courtyard' ? '6 × 6 m, open sky' : `${+(a.x1 - a.x0).toFixed(1)} × ${+(a.z1 - a.z0).toFixed(1)} m`;

// ---------- flying: a 20 cm sphere that slides along walls, floors, furniture and the roof ----------
function sphereBox(p, b, r) { // b = [x0,y0,z0,x1,y1,z1]
  const cx = clamp(p[0], b[0], b[3]), cy = clamp(p[1], b[1], b[4]), cz = clamp(p[2], b[2], b[5]);
  const dx = p[0] - cx, dy = p[1] - cy, dz = p[2] - cz, d2 = dx * dx + dy * dy + dz * dz;
  if (d2 >= r * r) return;
  if (d2 > 1e-10) { const d = Math.sqrt(d2), k = (r - d) / d; p[0] += dx * k; p[1] += dy * k; p[2] += dz * k; return; }
  const pen = [p[0] - b[0], b[3] - p[0], p[1] - b[1], b[4] - p[1], p[2] - b[2], b[5] - p[2]], mi = pen.indexOf(Math.min(...pen));
  const ax = mi >> 1, v = mi & 1 ? b[ax + 3] + r : b[ax] - r; p[ax] = v;
}
function flyMove(from, to) {
  if (S.ghost) return to;
  { const t = TH(to[0], to[2]); if (to[1] < t + 0.3) to = [to[0], t + 0.3, to[2]]; }
  const r = 0.2, n = Math.max(1, Math.ceil(vlen(vsub(to, from)) / 0.08)); let p = from.slice();
  for (let i = 1; i <= n; i++) {
    const prev = p.slice(); p = vadd(from, vsc(vsub(to, from), i / n));
    for (const b of SB_AABB) { if (p[0] < b[0] - 1 || p[0] > b[3] + 1 || p[1] < b[1] - 1 || p[1] > b[4] + 1 || p[2] < b[2] - 1 || p[2] > b[5] + 1) continue; sphereBox(p, b, r); }
    for (const o of objs) {
      if (!(o.furn || o.solid || o.kind === 'part')) continue; const B = o.body;
      if (Math.abs(B.position.x - p[0]) > 3 || Math.abs(B.position.z - p[2]) > 3 || Math.abs(B.position.y - p[1]) > 3) continue;
      const l = toLocal(o, p), lb = [o.min[0], o.min[1], o.min[2], o.max[0], o.max[1], o.max[2]], l0 = l.slice(); sphereBox(l, lb, r);
      if (l[0] !== l0[0] || l[1] !== l0[1] || l[2] !== l0[2]) p = vadd([B.position.x, B.position.y, B.position.z], qrot(B.quaternion, vsub(l, o.com)));
    }
    // the roof: you can't pass through it from either side
    if (underRoof(p[0], p[2]) || underRoof(prev[0], prev[2])) {
      const rp = roofH(prev[0], prev[2]), rn = roofH(p[0], p[2]), wasUnder = prev[1] < rp, isUnder = p[1] < rn;
      if (underRoof(p[0], p[2]) && wasUnder !== isUnder) p[1] = wasUnder ? rn - r - 0.12 : rn + r + 0.05;
      else if (underRoof(p[0], p[2]) && isUnder && p[1] > rn - r - 0.1) p[1] = rn - r - 0.12;
      else if (underRoof(p[0], p[2]) && !isUnder && p[1] < rn + r) p[1] = rn + r + 0.05;
    }
  }
  return p;
}
