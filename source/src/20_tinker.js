// ---------- 🧰 Tinkering: snap parts together with real joints, chain reactions in slow motion, pulleys and a zipline ----------
const WOOD_T = [0.6, 0.42, 0.24];
const partG = {
  plank: g => g.box(0, 0.02, 0, 1.2, 0.04, 0.2, WOOD_T, M.WOOD, { g: 0, r: 0.004 }),
  splank: g => g.box(0, 0.02, 0, 0.6, 0.04, 0.16, WOOD_T, M.WOOD, { g: 0, r: 0.004 }),
  block: g => g.box(0, 0.1, 0, 0.2, 0.2, 0.2, [0.7, 0.5, 0.3], M.WOOD, { r: 0.01 }),
  wheel: g => { g.cyl(0, -0.02, 0, 0.18, 0.04, 18, [0.25, 0.2, 0.16], M.WOOD); g.cyl(0, -0.025, 0, 0.04, 0.05, 10, [0.5, 0.5, 0.52], M.METAL); },
  ball: g => g.ell(0, 0.08, 0, 0.08, 0.08, 0.08, [0.85, 0.25, 0.15], M.PAINT, 14),
  domino: g => g.box(0, 0.15, 0, 0.14, 0.3, 0.035, [0.92, 0.9, 0.85], M.PAINT, { r: 0.005 }),
  ramp: g => { const L = 1.2, H = 0.4, W = 0.4; g.quad([-L / 2, 0, -W / 2], [L / 2, 0, -W / 2], [L / 2, 0, W / 2], [-L / 2, 0, W / 2], WOOD_T, M.WOOD); g.quad([-L / 2, H, -W / 2], [-L / 2, H, W / 2], [L / 2, 0, W / 2], [L / 2, 0, -W / 2], WOOD_T, M.WOOD);
    g.tri([-L / 2, 0, -W / 2], [-L / 2, H, -W / 2], [L / 2, 0, -W / 2], WOOD_T.map(c => c * 0.8), M.WOOD); g.tri([-L / 2, 0, W / 2], [L / 2, 0, W / 2], [-L / 2, H, W / 2], WOOD_T.map(c => c * 0.8), M.WOOD); g.quad([-L / 2, 0, -W / 2], [-L / 2, 0, W / 2], [-L / 2, H, W / 2], [-L / 2, H, -W / 2], WOOD_T, M.WOOD); },
  fulcrum: g => { g.tri([-0.15, 0, -0.1], [0.15, 0, -0.1], [0, 0.25, -0.1], [0.5, 0.35, 0.2], M.WOOD); g.tri([-0.15, 0, 0.1], [0, 0.25, 0.1], [0.15, 0, 0.1], [0.5, 0.35, 0.2], M.WOOD); g.quad([-0.15, 0, -0.1], [0, 0.25, -0.1], [0, 0.25, 0.1], [-0.15, 0, 0.1], [0.5, 0.35, 0.2], M.WOOD); g.quad([0.15, 0, -0.1], [0.15, 0, 0.1], [0, 0.25, 0.1], [0, 0.25, -0.1], [0.5, 0.35, 0.2], M.WOOD); },
  tbucket: g => { g.cyl(0, 0, 0, 0.12, 0.22, 14, [0.55, 0.55, 0.58], M.METAL, { r2: 0.14, caps: false }); g.cyl(0, 0, 0, 0.12, 0.01, 14, [0.55, 0.55, 0.58], M.METAL); },
  bell: g => { g.cyl(0, 0, 0, 0.07, 0.1, 14, [0.8, 0.62, 0.2], M.METAL, { r2: 0.03 }); g.cyl(0, 0.1, 0, 0.012, 0.04, 6, [0.4, 0.3, 0.1], M.METAL); },
  fan: g => { g.box(0, 0.05, 0, 0.3, 0.1, 0.3, [0.3, 0.32, 0.35], M.METAL); g.cyl(0, 0.1, 0, 0.02, 0.4, 6, [0.3, 0.32, 0.35], M.METAL); g.cyl(0, 0.5, 0, 0.2, 0.06, 16, [0.4, 0.6, 0.7], M.METAL, { rx: PI / 2 }); },
  rod: g => g.cyl(0, 0, 0, 0.015, 0.6, 8, [0.5, 0.5, 0.52], M.METAL),
  zippost: g => { g.cyl(0, 0, 0, 0.1, 3.4, 10, [0.35, 0.26, 0.18], M.WOOD); g.box(0, 3.25, 0, 0.5, 0.06, 0.12, [0.35, 0.26, 0.18], M.WOOD); g.box(0, 0.9, 0.25, 0.7, 0.06, 0.6, WOOD_T, M.WOOD); },
  pulley: g => { g.cyl(0, 0, 0, 0.08, 2.6, 8, [0.35, 0.26, 0.18], M.WOOD); g.box(0.4, 2.55, 0, 0.9, 0.08, 0.08, [0.35, 0.26, 0.18], M.WOOD); g.cyl(0.8, 2.42, -0.03, 0.07, 0.06, 12, [0.5, 0.5, 0.52], M.METAL, { rx: PI / 2 }); },
};
Object.assign(CAT, {
  plank: ['Plank', 'Tinker', partG.plank, { mass: 2.5 }], splank: ['Short plank', 'Tinker', partG.splank, { mass: 1.2 }], block: ['Block', 'Tinker', partG.block, { mass: 1.5 }],
  wheel: ['Wheel', 'Tinker', partG.wheel, { mass: 1.2, shapes: [SC(0, -0.02, 0, 0.18, 0.04)] }, false, false, false, PI / 2],
  ball: ['Ball', 'Tinker', partG.ball, { mass: 0.4, bouncy: true, shapes: [{ t: 'sph', c: [0, 0.08, 0], r: 0.08 }] }, false, true],
  domino: ['Domino', 'Tinker', partG.domino, { mass: 0.25 }, false, true], ramp: ['Ramp', 'Tinker', partG.ramp, { shapes: [SB(0.15, 0.09, 0, 0.9, 0.18, 0.4)] }, true],
  fulcrum: ['Lever stand', 'Tinker', partG.fulcrum, { shapes: [SB(0, 0.12, 0, 0.2, 0.24, 0.2)] }, true], tbucket: ['Bucket', 'Tinker', partG.tbucket, { mass: 0.8, shapes: [SB(0, 0.005, 0, 0.22, 0.01, 0.22), SB(0, 0.11, 0.12, 0.26, 0.22, 0.02), SB(0, 0.11, -0.12, 0.26, 0.22, 0.02), SB(0.12, 0.11, 0, 0.02, 0.22, 0.26), SB(-0.12, 0.11, 0, 0.02, 0.22, 0.26)] }, false, true],
  bell: ['Bicycle bell', 'Tinker', partG.bell, { mass: 0.2 }, false, true], fan: ['Fan', 'Tinker', partG.fan, { mass: 3 }], rod: ['Axle rod', 'Tinker', partG.rod, { mass: 0.3 }, false, true],
  zippost: ['Zipline post', 'Tinker', partG.zippost, { shapes: [SC(0, 0, 0, 0.1, 3.4), SB(0, 0.9, 0.25, 0.7, 0.06, 0.6)] }, true],
  pulley: ['Pulley hoist', 'Tinker', partG.pulley, { shapes: [SC(0, 0, 0, 0.08, 2.6)] }, true],
});
// ---- joints between parts: glue, hinge/axle, spring, rope ----
const JOINTS = [];
const bodyOf = uid => objs.find(o => o.d.built && +o.name.split('_').pop() === uid);
function makeJoint(rec) {
  const A = bodyOf(rec.a), B = bodyOf(rec.b); if (!A || !B) return null; const a = A.body, b = B.body, P = rec.p;
  const loc = (body, w) => { const v = qinv(body.quaternion, [w[0] - body.position.x, w[1] - body.position.y, w[2] - body.position.z]); return new Vec3(v[0], v[1], v[2]); };
  let con = null, spring = null;
  if (rec.t === 'glue') con = new CANNON.LockConstraint(a, b, { maxForce: 400 });
  else if (rec.t === 'hinge') { const ax = rec.axis, la = qinv(a.quaternion, ax), lb = qinv(b.quaternion, ax); con = new CANNON.HingeConstraint(a, b, { pivotA: loc(a, P), pivotB: loc(b, P), axisA: new Vec3(...la), axisB: new Vec3(...lb), maxForce: 400 }); }
  else if (rec.t === 'rope') con = new CANNON.DistanceConstraint(a, b, rec.len || vlen(vsub([a.position.x, a.position.y, a.position.z], [b.position.x, b.position.y, b.position.z])), 300);
  else if (rec.t === 'spring') spring = new CANNON.Spring(a, b, { restLength: rec.len, stiffness: 80, damping: 3 });
  if (con) { world.addConstraint(con); con.collideConnected = rec.t === 'rope'; }
  A.d.joined = B.d.joined = true; a.wakeUp(); b.wakeUp();
  const j = { rec, con, spring, A, B }; JOINTS.push(j); return j;
}
function unJoint(j) { if (j.con) world.removeConstraint(j.con); JOINTS.splice(JOINTS.indexOf(j), 1); }
PRESTEP.push(() => { for (const j of JOINTS) if (j.spring) j.spring.applyForce(); });
try { const s = store.get('build1'); if (s && s.joints) for (const r of s.joints) makeJoint(r); } catch (e) { }
// joint tool: tap one part, then another
const TINK = { tool: null, first: null, running: false, follow: null, prevSlow: 1 };
function jointTap(o) {
  if (!o || !o.d.built) { toast('Tap a placed part', 1200); return; }
  if (!TINK.first) { TINK.first = o; toast(`${o.label} chosen · now tap the part to ${TINK.tool === 'cut' ? 'cut it from' : 'join it to'}`, 1800); return; }
  const A = TINK.first, B = o; TINK.first = null; if (A === B) return;
  const pa = [A.body.position.x, A.body.position.y, A.body.position.z], pb = [B.body.position.x, B.body.position.y, B.body.position.z], uid = q => +q.name.split('_').pop();
  if (TINK.tool === 'cut') { for (const j of JOINTS.slice()) if ((j.A === A && j.B === B) || (j.A === B && j.B === A)) unJoint(j); buildSave(); toast('Unjoined', 1000); return; }
  const rec = { t: TINK.tool, a: uid(A), b: uid(B), p: B.d.built === 'wheel' ? pb : A.d.built === 'wheel' ? pa : vsc(vadd(pa, pb), 0.5), len: vlen(vsub(pa, pb)) };
  if (TINK.tool === 'hinge') { const W = B.d.built === 'wheel' ? B : A.d.built === 'wheel' ? A : null;
    rec.axis = W ? qrot(W.body.quaternion, [0, 1, 0]) : vnorm(vcross(camFwd(), [0, 1, 0])); }
  makeJoint(rec); buildSave(); sndHit(1.2, 'wood', 'join');
  toast({ glue: 'Glued together', hinge: B.d.built === 'wheel' || A.d.built === 'wheel' ? 'Wheel on its axle · it can spin' : 'Hinged · it can swing', spring: 'Spring attached', rope: 'Tied with rope' }[TINK.tool], 1500);
}
canvas.addEventListener('pointerup', e => { if (!BUILD.on || !TINK.tool || BUILD.item) return; const r = canvas.getBoundingClientRect(); const pk = pickAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, false); e.stopImmediatePropagation(); jointTap(pk && pk.o); }, true);
// draw ropes and springs
const jSeg = m4();
EXTRA_DRAW.push((prog, shadow) => { if (shadow) return;
  for (const j of JOINTS) { if (j.rec.t !== 'rope' && j.rec.t !== 'spring') continue; const a = j.A.body.position, b = j.B.body.position;
    if (j.rec.t === 'rope') { m4seg(jSeg, [a.x, a.y, a.z], [b.x, b.y, b.z], 0.008); drawMesh(prog, strMesh, jSeg); }
    else { const n = 14, pa = [a.x, a.y, a.z], d = vsub([b.x, b.y, b.z], pa), side = vsc(vnorm(vcross(d, [0, 1, 0.3])), 0.05); for (let i = 0; i < n; i++) { const p0 = vadd(vadd(pa, vsc(d, i / n)), vsc(side, i % 2 ? 1 : -1)), p1 = vadd(vadd(pa, vsc(d, (i + 1) / n)), vsc(side, i % 2 ? -1 : 1)); m4seg(jSeg, p0, p1, 0.006); drawMesh(prog, strMesh, jSeg); } } } });
// bells ring when hit; fans blow on what is in front of them
function tinkerHooks(o) {
  if (o.d.built === 'bell' && !o.bellHook) { o.bellHook = true; o.body.addEventListener('collide', ev => { const v = Math.abs(ev.contact.getImpactVelocityAlongNormal()); if (v > 0.6 && AUD.ctx && S.sound) { tone(2350, Math.min(0.5, v * 0.12), 1.4); tone(4700, Math.min(0.2, v * 0.05), 0.8); } }); }
}
PRESTEP.push(() => { for (const o of objs) { if (!o.d.built) continue; tinkerHooks(o); if (o.d.built !== 'fan' || !o.fanOn) continue; const f = qrot(o.body.quaternion, [0, 0, 1]), p = vadd([o.body.position.x, o.body.position.y + 0.4, o.body.position.z], [0, 0, 0]);
    for (const q of objs) { if (q === o || q.body.type !== Body.DYNAMIC || !q.inWorld) continue; const d = vsub([q.body.position.x, q.body.position.y, q.body.position.z], p), L = vlen(d); if (L > 3 || L < 0.05) continue; const c = vdot(d, f) / L; if (c < 0.7) continue;
      const k = (1 - L / 3) * c * 6 * Math.min(1, q.body.mass); q.body.applyForce(new Vec3(f[0] * k, f[1] * k, f[2] * k), q.body.position); q.body.wakeUp(); } } });
// ---- ▶ run a chain reaction: slow motion, a camera that follows the action, then reset everything to where you set it up ----
function tinkRun() {
  if (TINK.running) return tinkStop(); TINK.running = true; TINK.prevSlow = S.slowmo; S.slowmo = 0.35; setCamMode('fly'); toast('▶ Running in slow motion', 1500); trayRender();
}
function tinkTools(mk, bar) {
  bar.append(' · Join: ');
  for (const [t, lab] of [['glue', '🔗 Glue'], ['hinge', '⚙ Hinge/axle'], ['spring', '〰 Spring'], ['rope', '🪢 Rope'], ['cut', '✂ Unjoin']]) { const b = mk(lab, () => { TINK.tool = TINK.tool === t ? null : t; TINK.first = null; BUILD.item = null; trayRender(); if (TINK.tool) toast('Tap the first part', 1200); }); if (TINK.tool === t) b.classList.add('on'); }
  bar.append(' · '); mk(TINK.running ? '⏹ Stop' : '▶ Run', tinkRun); mk('⟲ Reset parts', tinkReset);
}
function tinkStop() { TINK.running = false; S.slowmo = TINK.prevSlow || 1; trayRender(); }
function tinkReset() { for (const o of objs) if (o.d.built && o.body.type === Body.DYNAMIC) { if (!o.inWorld) { world.addBody(o.body); o.inWorld = true; } placeBody(o, o.home.pos, o.home.q); o.body.sleep(); } tinkStop(); toast('Parts back where you set them', 1300); }
function tinkFollow(dt) {
  if (!TINK.running) return; let c = [0, 0, 0], w = 0;
  for (const o of objs) { if (!o.d.built || o.body.type !== Body.DYNAMIC) continue; const v = o.body.velocity.length(); if (v < 0.15) continue; c = vadd(c, vsc([o.body.position.x, o.body.position.y, o.body.position.z], v)); w += v; }
  if (!w) return; c = vsc(c, 1 / w); TINK.follow = TINK.follow ? vadd(TINK.follow, vsc(vsub(c, TINK.follow), 1 - Math.exp(-dt * 3))) : c;
  const back = vsub(cam.pos, TINK.follow), L = vlen(back), want = vadd(TINK.follow, vsc(vnorm(back), clamp(L, 2.2, 3.5)));
  cam.pos = vadd(cam.pos, vsc(vsub(want, cam.pos), 1 - Math.exp(-dt * 2))); const d = vsub(TINK.follow, cam.pos); cam.yaw = Math.atan2(d[0], -d[2]); cam.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
}
// ---- the zipline: stand by a post and press Z (or tap Ride) to fly along the rope to the nearest other post ----
const zipPosts = () => objs.filter(o => o.d.built === 'zippost');
const zipTop = o => vadd(originOf(o), [0, 3.25, 0]);
EXTRA_DRAW.push((prog, shadow) => { const P = zipPosts(); if (P.length < 2) return;
  for (const a of P) { let best = null, bd = 1e9; for (const b of P) { if (b === a) continue; const d = vlen(vsub(zipTop(a), zipTop(b))); if (d < bd) { bd = d; best = b; } }
    if (best && a.name < best.name || (best && zipNearest(best) !== a)) { m4seg(jSeg, zipTop(a), zipTop(best), 0.012); drawMesh(prog, strMesh, jSeg); } } });
function zipNearest(a) { let best = null, bd = 1e9; for (const b of zipPosts()) { if (b === a) continue; const d = vlen(vsub(zipTop(a), zipTop(b))); if (d < bd) { bd = d; best = b; } } return best; }
const ZIP = { t: 0, v: 0, a: null, b: null };
function zipStart() {
  if (camMode !== 'walk') return false; let near = null; for (const o of zipPosts()) { const p = originOf(o); if (Math.hypot(p[0] - PL.p[0], p[2] - PL.p[2]) < 2) near = o; }
  if (!near) return false; const other = zipNearest(near); if (!other) { toast('Place a second zipline post to tie the rope to', 1800); return true; }
  ZIP.a = zipTop(near); ZIP.b = zipTop(other); ZIP.t = 0; ZIP.v = 1.2; TRAVEL.fn = zipUpdate; sndHit(1, 'wood', 'zip'); toast('Wheee! (Space to let go)', 1500); return true;
}
function zipUpdate(dt, fx, fz, jump) {
  const L = vlen(vsub(ZIP.b, ZIP.a)), dir = vsc(vsub(ZIP.b, ZIP.a), 1 / L), slope = -dir[1];
  ZIP.v = clamp(ZIP.v + (9.8 * slope - 0.4 * ZIP.v * 0.3) * dt, 0.8, 12); ZIP.t = Math.min(1, ZIP.t + ZIP.v * dt / L);
  const sag = Math.sin(ZIP.t * PI) * Math.min(1.2, L * 0.03), p = vadd(vadd(ZIP.a, vsc(vsub(ZIP.b, ZIP.a), ZIP.t)), [0, -0.25 - sag, 0]);
  cam.pos = p; PL.p = vadd(p, [0, -1.55, 0]); cam.yaw += (Math.atan2(dir[0], -dir[2]) - cam.yaw) * Math.min(1, dt * 2);
  if (jump || ZIP.t >= 1) { TRAVEL.fn = null; walkTo(vadd(ZIP.t >= 1 ? ZIP.b : p, [0, -1.7, 0.4])); toast(ZIP.t >= 1 ? 'Landed!' : 'Let go!', 1000); }
}
// ---- pulley hoist: a basket on a rope; tap the post to raise or lower it ----
const HOISTS = new Map();
function hoistFor(o) { if (HOISTS.has(o)) return HOISTS.get(o);
  const top = vadd(originOf(o), qrot(o.body.quaternion, [0.8, 2.42, 0])), anchor = new Body({ type: Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 }); anchor.position.set(...top); world.addBody(anchor);
  const bk = spawnObj('basket', vadd(top, [0, -2.2, 0]), 0); bk.d.hoisted = true; const con = new CANNON.DistanceConstraint(anchor, bk.body, 2.1, 200); world.addConstraint(con);
  const h = { o, anchor, bk, con, len: 2.1, target: 2.1 }; HOISTS.set(o, h); return h; }
PRESTEP.push(dt => { for (const h of HOISTS.values()) { if (Math.abs(h.len - h.target) > 0.01) { h.len += clamp(h.target - h.len, -0.6 * dt, 0.6 * dt); h.con.distance = h.len; h.bk.body.wakeUp(); } } });
function tinkInteract(o) {
  if (o.d.built === 'fan') { o.fanOn = !o.fanOn; toast(o.fanOn ? 'Fan on' : 'Fan off', 900); return true; }
  if (o.d.built === 'pulley') { const h = hoistFor(o); h.target = h.target > 1 ? 0.35 : 2.1; toast(h.target < 1 ? 'Hauling it up' : 'Lowering it down', 1000); sndHit(1, 'wood', 'pulley'); return true; }
  if (o.d.built === 'zippost') return zipStart();
  return false;
}
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.repeat) return; if (e.key.toLowerCase() === 'z' && !e.ctrlKey && !e.metaKey && !BUILD.on) zipStart(); });
