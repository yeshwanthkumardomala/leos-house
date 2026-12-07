// ---------- Leo: procedural boy + third-person views ----------
// Design sheet: 12, black curly hair with brown streaks, clean face, loose olive tee, khaki shorts, rubber sandals.
const TP = { mode: 0, on: false, back: 0, cur: 0, eye: [0, 0, 0], bodyYaw: 0, ph: 0, last: null, spd: 0, seen: false, piv: null, air: 0 };
const LEO = (() => {
  // design sheet: plain village kid — loose olive tee, khaki shorts, rubber sandals; medium-to-deep brown skin; black curly hair with a few brown streaks; clean face
  const SKIN = [0.45, 0.27, 0.16], SKIN_D = [0.37, 0.21, 0.12], HAIR = [0.04, 0.03, 0.025], STREAK = [0.24, 0.13, 0.07], TEE = [0.40, 0.43, 0.22], TEE_D = [0.33, 0.36, 0.18],
    SHORT = [0.62, 0.54, 0.36], SHORT_D = [0.52, 0.45, 0.29], SOLE = [0.16, 0.13, 0.11], STRAP = [0.2, 0.32, 0.42];
  const mk = f => { const g = new GB(); f(g); return buildMesh(gl, g); };
  const torso = mk(g => {
    g.ell(0, 0.06, 0, 0.135, 0.09, 0.095, SHORT, M.FELT, 12);                                 // shorts seat
    g.ell(0, 0.25, 0, 0.155, 0.21, 0.105, TEE, M.FELT, 14);                                  // loose olive tee
    g.cyl(0, 0.04, 0, 0.152, 0.09, 14, TEE_D, M.FELT, { r2: 0.158, caps: false });           // untucked hem hanging over the shorts
    g.ell(0, 0.43, 0.005, 0.145, 0.045, 0.092, TEE, M.FELT, 12);                             // shoulders
    g.ell(0, 0.44, -0.04, 0.05, 0.02, 0.03, TEE_D, M.FELT, 10);                              // round neckline
    g.cyl(0, 0.43, 0, 0.045, 0.08, 10, SKIN, M.PAINT);                                       // neck
  });
  const head = mk(g => {
    g.ell(0, 0.12, 0, 0.105, 0.125, 0.112, SKIN, M.PAINT, 16);                               // head
    g.ell(0, 0.05, -0.04, 0.085, 0.06, 0.08, SKIN, M.PAINT, 12);                             // jaw / cheeks
    g.ell(0, 0.105, -0.115, 0.016, 0.022, 0.018, SKIN_D, M.PAINT, 8);                        // nose
    for (const s of [-1, 1]) {
      g.ell(s * 0.04, 0.135, -0.1, 0.016, 0.018, 0.01, [0.97, 0.95, 0.92], M.PAINT, 8);       // eye whites
      g.ell(s * 0.04, 0.133, -0.108, 0.01, 0.012, 0.006, [0.06, 0.035, 0.02], M.PAINT, 8);    // dark eyes
      g.box(s * 0.042, 0.168, -0.103, 0.035, 0.009, 0.01, HAIR, M.PAINT, { rz: s * -0.12 });  // eyebrows
      g.ell(s * 0.108, 0.115, 0, 0.018, 0.03, 0.022, SKIN_D, M.PAINT, 8);                     // ears
    }
    g.ell(0, 0.06, -0.106, 0.026, 0.007, 0.006, [0.36, 0.14, 0.11], M.PAINT, 8);             // mouth
    // black curly hair with a few brown streaks
    let k = 7; const rn = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 52; i++) { const a = rn() * Math.PI * 2, e = rn() * 1.25 - 0.15, r = 0.115 + rn() * 0.02, x = Math.cos(a) * Math.cos(e) * r, z = Math.sin(a) * Math.cos(e) * r, y = 0.14 + Math.sin(e) * r * 1.05;
      if (z < -0.06 && y < 0.2) continue; const sz = 0.035 + rn() * 0.02; g.ell(x, y, z, sz, sz * 0.9, sz, i % 9 === 4 ? STREAK : HAIR, M.WOOL, 8, { lumpy: true }); }
    for (let i = 0; i < 9; i++) { const x = -0.08 + i * 0.02, sz = 0.03; g.ell(x, 0.215 - Math.abs(x) * 0.3, -0.085, sz, sz * 0.8, sz, i === 6 ? STREAK : HAIR, M.WOOL, 8, { lumpy: true }); } // fringe curls
  });
  const upArm = mk(g => { g.ell(0, -0.03, 0, 0.06, 0.065, 0.06, TEE, M.FELT, 10); g.cyl(0, -0.13, 0, 0.056, 0.11, 10, TEE_D, M.FELT, { r2: 0.06 }); g.cyl(0, -0.27, 0, 0.038, 0.15, 10, SKIN, M.PAINT, { r2: 0.042 }); });  // short sleeve, bare arm
  const loArm = mk(g => { g.cyl(0, -0.2, 0, 0.033, 0.2, 10, SKIN, M.PAINT, { r2: 0.038 }); g.ell(0, -0.27, -0.005, 0.034, 0.05, 0.022, SKIN, M.PAINT, 10); g.ell(0.025, -0.26, -0.02, 0.012, 0.025, 0.012, SKIN, M.PAINT, 8); });
  const thigh = mk(g => { g.cyl(0, -0.22, 0, 0.074, 0.24, 12, SHORT, M.FELT, { r2: 0.08 }); g.box(0.074, -0.12, 0, 0.02, 0.08, 0.07, SHORT_D, M.FELT);   // khaki shorts, side pocket
    g.cyl(0, -0.35, 0, 0.044, 0.14, 10, SKIN, M.PAINT, { r2: 0.05 }); });
  const shin = mk(g => { g.ell(0, 0, 0, 0.05, 0.05, 0.05, SKIN, M.PAINT, 8); g.cyl(0, -0.3, 0, 0.036, 0.3, 10, SKIN, M.PAINT, { r2: 0.045 });
    g.ell(0, -0.33, -0.05, 0.042, 0.03, 0.1, SKIN, M.PAINT, 10);                                                    // bare foot
    g.box(0, -0.363, -0.048, 0.09, 0.016, 0.22, SOLE, M.LEATHER); g.box(0, -0.335, -0.075, 0.088, 0.014, 0.03, STRAP, M.LEATHER, { rx: 0.2 }); // rubber sandal + strap
    for (const sx of [-1, 1]) g.box(sx * 0.03, -0.345, -0.11, 0.012, 0.03, 0.012, STRAP, M.LEATHER, { rz: sx * 0.5 }); });
  return { torso, head, upArm, loArm, thigh, shin };
})();
// ---- tiny bone maths (column-major 4x4) ----
function lmat(t, ry = 0, rx = 0, rz = 0) { const R = eulerR(ry, rx, rz), m = new Float32Array(16);
  m[0] = R[0]; m[1] = R[3]; m[2] = R[6]; m[4] = R[1]; m[5] = R[4]; m[6] = R[7]; m[8] = R[2]; m[9] = R[5]; m[10] = R[8]; m[12] = t[0]; m[13] = t[1]; m[14] = t[2]; m[15] = 1; return m; }
const lmul = (a, b) => m4mul(new Float32Array(16), a, b), lpt = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
// solve shoulder angles so the arm (hanging along -Y) points along local vector v
function aimArm(v) { const L = Math.hypot(v[0], v[1], v[2]) || 1, x = v[0] / L, y = v[1] / L, z = v[2] / L; const rx = Math.acos(clamp(-y, -1, 1)); return { ry: Math.atan2(-x, -z), rx }; }
// pose: everything Leo is doing this frame
function leoPose() {
  const t = performance.now() / 1000, P = { base: PL.p.slice(), yaw: TP.bodyYaw, hip: 0.72, lean: 0, tx: [0, 0], kn: [0, 0], sh: [{ rx: 0.05, ry: 0, rz: 0.06 }, { rx: 0.05, ry: 0, rz: -0.06 }], el: [0.15, 0.15], headY: 0, headX: 0, roll: 0, swing: 0 };
  const a = clamp(TP.spd / 2.6, 0, 1.3), ph = TP.ph;
  // walk / run / idle
  P.tx = [Math.sin(ph) * 0.55 * a, -Math.sin(ph) * 0.55 * a]; P.kn = [Math.max(0, -Math.cos(ph)) * 0.9 * a + 0.05, Math.max(0, Math.cos(ph)) * 0.9 * a + 0.05];
  P.sh[0].rx = -Math.sin(ph) * 0.5 * a + 0.05; P.sh[1].rx = Math.sin(ph) * 0.5 * a + 0.05; P.el = [0.2 + 0.4 * a, 0.2 + 0.4 * a];
  P.base[1] += Math.abs(Math.sin(ph)) * 0.035 * a; P.lean = 0.08 * a * a;
  if (a < 0.05) { P.headY = Math.sin(t * 0.37) * 0.35 * Math.max(0, Math.sin(t * 0.13)); P.headX = Math.sin(t * 0.21) * 0.08; P.base[1] += Math.sin(t * 1.6) * 0.004; }
  if (MOVE.dip > 0.02) { P.base[1] -= MOVE.dip * 0.5; P.kn = [P.kn[0] + MOVE.dip * 3, P.kn[1] + MOVE.dip * 3]; P.tx = [P.tx[0] + MOVE.dip * 1.5, P.tx[1] + MOVE.dip * 1.5]; } // landing squash
  if (!PL.ground && TP.air > 0.08) { P.tx = [0.6, 0.25]; P.kn = [1.1, 0.7]; P.sh[0].rx = P.sh[1].rx = 0.9; P.sh[0].rz = 0.35; P.sh[1].rz = -0.35; P.el = [0.5, 0.5]; }
  if (PL.h < 1.5) { P.hip = 0.48; P.tx = [1.3 + P.tx[0] * 0.4, 1.3 + P.tx[1] * 0.4]; P.kn = [2.0, 2.0]; P.lean = 0.45; }
  const f = TRAVEL.fn;
  if (f === bikeRide || (BIKE.riding && f)) { const q = BIKE.pedal; P.base = vadd(BIKE.pos, qrot(qFromYaw(BIKE.yaw), [-0.15, 0, 0])); P.yaw = cam.yaw; P.hip = 0.86; P.lean = 0.35;
    P.tx = [1.2 + Math.sin(q) * 0.4, 1.2 - Math.sin(q) * 0.4]; P.kn = [1.4 + Math.cos(q) * 0.4, 1.4 - Math.cos(q) * 0.4]; P.sh[0] = { rx: 1.1, ry: 0, rz: 0.12 }; P.sh[1] = { rx: 1.1, ry: 0, rz: -0.12 }; P.el = [0.3, 0.3]; }
  else if (f === zipUpdate || f === rootSwing) { P.hang = true; P.sh[0] = { rx: 2.95, ry: 0, rz: 0.12 }; P.sh[1] = { rx: 2.95, ry: 0, rz: -0.12 }; P.el = [0.15, 0.15]; P.tx = [0.35 + Math.sin(t * 3) * 0.1, 0.2 - Math.sin(t * 3) * 0.1]; P.kn = [0.6, 0.4]; P.headX = 0.2;
    const grip = f === zipUpdate ? vadd(TP.eye, [0, 0.25, 0]) : vadd(TP.eye, [0, -0.1, 0]); P.base = vadd(grip, [0, -1.7, 0]); P.yaw = cam.yaw; if (f === rootSwing) P.swing = SWG.th; }
  else if (f === benchRest || RIDE.o) { const seatY = f === benchRest ? BANYAN.bench[1] + 0.47 : PL.p[1] + 0.5; P.base = f === benchRest ? [BANYAN.bench[0], seatY - 0.62, BANYAN.bench[2]] : [PL.p[0], seatY - 0.62, PL.p[2]];
    P.tx = [1.5, 1.45]; P.kn = [1.5, 1.4]; P.sh[0] = { rx: 0.35, ry: 0, rz: 0.15 }; P.sh[1] = { rx: 0.35, ry: 0, rz: -0.15 }; P.el = [0.9, 0.9]; P.yaw = cam.yaw; P.sit = true; }
  return P;
}
const LM = new Float32Array(16);
function drawLeo(prog, shadow) {
  if (!TP.on && !(AD.on && camMode === 'walk') && !(camMode === 'fly' && (TP.mode > 0 || TC.dir) && TP.seen)) return; if (shadow && S.quality === 'low') return;
  const P = leoPose(), root = lmat(P.base, -P.yaw, 0, 0), hipM = lmul(root, lmat([0, P.hip, 0], 0, P.swing ? -P.swing : 0, 0)), torsoM = lmul(hipM, lmat([0, 0, 0], 0, -P.lean, 0));
  drawMesh(prog, LEO.torso, torsoM);
  drawMesh(prog, LEO.head, lmul(torsoM, lmat([0, 0.5, 0], P.headY, P.headX + P.lean * 0.5, 0)));
  // arms: if holding something, reach both hands to it
  let reach = null; if (grab && grab.carry && !P.hang && !P.sit) { const b = grab.o.body; reach = [b.position.x, b.position.y, b.position.z]; }
  for (let s = 0; s < 2; s++) { const sx = s ? 0.19 : -0.19, sh = P.sh[s]; let A = sh, el = P.el[s];
    if (reach) { const o = lpt(torsoM, [sx, 0.42, 0]); // shoulder world position
      const w = vsub(reach, o);
      const cy = Math.cos(-P.yaw), sy = Math.sin(-P.yaw); const l = [cy * w[0] - sy * w[2] + (s ? -0.1 : 0.1), w[1], sy * w[0] + cy * w[2]]; // world -> body (undo yaw), hands either side
      const aim = aimArm(l); A = { rx: aim.rx, ry: aim.ry, rz: 0 }; el = clamp(0.9 - Math.hypot(...l) * 1.2, 0.05, 0.9); }
    const shM = lmul(torsoM, lmat([sx, 0.42, 0], A.ry, A.rx, A.rz)); drawMesh(prog, LEO.upArm, shM); drawMesh(prog, LEO.loArm, lmul(shM, lmat([0, -0.27, 0], 0, el, 0))); }
  for (let s = 0; s < 2; s++) { const thM = lmul(hipM, lmat([s ? 0.075 : -0.075, 0.02, 0], 0, P.tx[s], 0)); drawMesh(prog, LEO.thigh, thM); drawMesh(prog, LEO.shin, lmul(thM, lmat([0, -0.36, 0], 0, -P.kn[s], 0))); }
}
EXTRA_DRAW.push(drawLeo);
// ---- third-person camera: shoulder or wide follow, pulled in by walls, roofs and ceilings ----
const TP_MODES = [null, { back: 2.2, side: 0.42, up: 0.18, h: 1.3 }, { back: 3.6, side: 0, up: 0.7, h: 1.15 }];
const TP_RES = new CANNON.RaycastResult();
function tpUpdate(dt) {
  TP.on = TP.mode > 0 && camMode === 'walk' && !cam.anim && !CINE.driving && !AD.on;
  if (camMode === 'walk') { if (!TP.seen) TP.bodyYaw = cam.yaw; TP.seen = true; const lp = TP.last || PL.p.slice(), d = Math.hypot(PL.p[0] - lp[0], PL.p[2] - lp[2]), v = dt > 0 ? d / dt : 0;
    TP.spd += (Math.min(v, 7) - TP.spd) * Math.min(1, dt * 10); TP.ph += Math.min(d, 0.5) * 5.2; TP.air = PL.ground ? 0 : TP.air + dt;
    if (d > 0.002 && !(grab && grab.carry)) { let want = Math.atan2(PL.p[0] - lp[0], -(PL.p[2] - lp[2])), dd = want - TP.bodyYaw; while (dd > PI) dd -= TAU; while (dd < -PI) dd += TAU; TP.bodyYaw += dd * Math.min(1, dt * 10); }
    else if (grab && grab.carry) { let dd = cam.yaw - TP.bodyYaw; while (dd > PI) dd -= TAU; while (dd < -PI) dd += TAU; TP.bodyYaw += dd * Math.min(1, dt * 8); }
    TP.last = PL.p.slice(); }
  TP.eye = cam.pos.slice(); if (!TP.on) { TP.back = 0; return; }
  const C = TP_MODES[TP.mode], f = camFwd(), rt = vnorm([Math.cos(cam.yaw), 0, Math.sin(cam.yaw)]);
  const hang = TRAVEL.fn === zipUpdate || TRAVEL.fn === rootSwing, piv = hang ? vadd(cam.pos, [0, TRAVEL.fn === zipUpdate ? -0.6 : -1.0, 0]) : [PL.p[0], (TRAVEL.fn === benchRest || RIDE.o ? cam.pos[1] - 0.25 : PL.p[1] + C.h * (PL.h < 1.5 ? 0.7 : 1)), PL.p[2]];
  TP.piv = TP.piv ? vadd(TP.piv, vsc(vsub(piv, TP.piv), Math.min(1, dt * 14))) : piv; if (vlen(vsub(TP.piv, piv)) > 3) TP.piv = piv;
  const off = vadd(vadd(vsc(f, -C.back), vsc(rt, C.side)), [0, C.up, 0]); let L = vlen(off); const dir = vsc(off, 1 / L);
  const from = new Vec3(...TP.piv), to = new Vec3(...vadd(TP.piv, vsc(dir, L + 0.25))); TP_RES.reset();
  world.raycastClosest(from, to, { skipBackfaces: false, collisionFilterMask: G.STATIC | G.FURN | G.DOOR }, TP_RES);
  if (TP_RES.hasHit) L = Math.max(0.35, TP_RES.distance - 0.25);
  for (let i = 0; i < 8; i++) { const p = vadd(TP.piv, vsc(dir, L)); const g = TH(p[0], p[2]); let top = ceilingAt([TP.piv[0], TP.piv[1] - 1.2, TP.piv[2]]); if (underRoof(p[0], p[2]) && TP.piv[1] < roofH(p[0], p[2])) top = Math.min(top, roofH(p[0], p[2]));
    if (p[1] < g + 0.25 || p[1] > top - 0.15) L *= 0.8; else break; }
  TP.cur = L < TP.cur ? L : TP.cur + (L - TP.cur) * Math.min(1, dt * 3);
  if (L < 0.75 && !hang) { TP.on = false; TP.back = 0; TP.cur = Math.max(TP.cur, 0.75); return; } // too tight (small room, doorway): look through Leo's eyes for now
  TP.back = TP.cur; cam.pos = vadd(TP.piv, vsc(dir, TP.cur));
}
function tpCycle(m) { TP.mode = m === undefined ? (TP.mode + 1) % 3 : m; TP.cur = 0.8;
  toast(['👁 First person', '👁 Over the shoulder', '👁 Wide follow'][TP.mode] + ' · Tab to switch', 1400); const b = $('bView'); if (b) b.classList.toggle('on', TP.mode > 0);
  if (camMode !== 'walk' && TP.mode > 0 && !BUILD.on) setCamMode('walk'); }
// first person is the main view on every load; third person only when asked for
addEventListener('keydown', e => { if (e.key === 'Tab' && !(e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) { e.preventDefault(); if (!e.repeat) tpCycle(); } });
{ const bar = $('bCine') && $('bCine').parentNode; if (bar) { const b = document.createElement('button'); b.id = 'bView'; b.type = 'button'; b.title = 'View: first person / over the shoulder / wide (Tab)'; b.setAttribute('aria-label', 'Camera view');
  b.innerHTML = '<span class="tx">👁 3rd person view</span><span class="ic" aria-hidden="true">👁</span>'; b.onclick = () => tpCycle(); bar.insertBefore(b, $('bCine')); b.classList.toggle('on', TP.mode > 0); } }
window.__TP = { TP, tpCycle, leoPose, LEO };
