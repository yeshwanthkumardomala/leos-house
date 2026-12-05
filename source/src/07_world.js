// ---------- world: objects, physics, cloth, picking, camera ----------
const meshRoom = buildMesh(gl, HOUSE_GB), meshGrounds = buildMesh(gl, GROUNDS_GB), meshFar = buildMesh(gl, GROUNDS_FAR_GB), meshTerr = buildMesh(gl, GROUNDS_TERR_GB), meshPond = buildMesh(gl, POND_GB), meshRoof = buildMesh(gl, buildRoof()), meshSky = buildMesh(gl, buildBackdrop());
const segMesh = (() => { const g = new GB(); g.box(0, 0.5, 0, 1, 1, 1, [0.14, 0.13, 0.12], M.METAL, { exact: true, r: 0.12 }); return buildMesh(gl, g); })();
const strMesh = (() => { const g = new GB(); g.box(0, 0.5, 0, 1, 1, 1, [0.75, 0.68, 0.55], M.PAINT, { exact: true, sharp: true }); return buildMesh(gl, g); })();
const { Body, Vec3, Quaternion: CQ } = CANNON;
const G = { STATIC: 1, FURN: 2, SMALL: 4, PLAYER: 8, PART: 16, HANG: 32, DOOR: 64 };

// ---- objects ----
const objs = OBJ_DEFS.map(d => {
  const g = new GB(); d.build(g); const mesh = buildMesh(gl, g);
  const com = [0, 1, 2].map(k => (mesh.min[k] + mesh.max[k]) / 2);
  return { d, name: d.name, label: d.label, kind: d.kind, wall: d.wall || null, mesh, min: mesh.min, max: mesh.max, com,
    small: !!d.small, solid: !!d.solid, lamp: d.lamp || null, model: m4(), squash: 0, pos: d.pos.slice(), q: qFromYaw(d.ry), body: null, joint: null };
});
const byName = Object.fromEntries(objs.map(o => [o.name, o]));
const bed = byName.bed, lanternObj = byName.lantern, hangLantern = byName.hanglantern, dogbed = byName.dogbed;

// ---- move the old (tight) layout into the bigger room ----
(function remapLayout() {
  const ax = (v, H, NH, h) => { const d = H - (Math.abs(v) + h); return d < 0.6 ? Math.sign(v || 1) * (NH - h - Math.max(d, 0.01)) : v * NH / H; };
  const foot = o => { const c = Math.abs(Math.cos(o.d.ry)), s = Math.abs(Math.sin(o.d.ry)), hx = (o.max[0] - o.min[0]) / 2, hz = (o.max[2] - o.min[2]) / 2; return [c * hx + s * hz, s * hx + c * hz]; };
  const oldSill = { x0: -0.22, x1: 1.82, z0: -2.26, z1: -1.88, y: 0.965 };
  const parentOf = new Map();
  for (const o of objs) {
    if (o.kind !== 'floor' || o.d.abs || o.d.world || o.pos[1] < 0.01) continue;
    let best = null;
    for (const p of objs) for (const s of (p.d.surfaces || [])) {
      if (p === o || p.d.world || Math.abs(o.pos[1] - (p.d.pos[1] + s.y)) > 0.03) continue;
      const l = rotY(o.pos[0] - p.d.pos[0], o.pos[2] - p.d.pos[2], -p.d.ry);
      if (l[0] >= s.x0 - 0.03 && l[0] <= s.x1 + 0.03 && l[1] >= s.z0 - 0.03 && l[1] <= s.z1 + 0.03) best = p;
    }
    if (best) parentOf.set(o, best);
    else if (Math.abs(o.pos[1] - oldSill.y) < 0.03 && o.pos[2] < oldSill.z1) parentOf.set(o, 'sill');
  }
  const newPos = new Map();
  const place = o => {
    if (newPos.has(o)) return newPos.get(o);
    let np;
    if (o.d.abs || o.d.world || o.kind === 'part') np = o.pos.slice();
    else if (o.kind === 'wall') { np = o.pos.slice(); const w = (o.d.w || 0.3) / 2; if (o.wall === 'L' || o.wall === 'R') np[2] = ax(np[2], OLD.hd, ROOM.hd, w); else np[0] = ax(np[0], OLD.hw, ROOM.hw, w); }
    else if (parentOf.get(o) === 'sill') np = [lerp(WIN.x0, WIN.x1, (o.pos[0] + 0.12) / 1.84), o.pos[1], -ROOM.hd + (o.pos[2] + OLD.hd)];
    else if (parentOf.has(o)) { const p = parentOf.get(o), pp = place(p); np = [pp[0] + o.pos[0] - p.d.pos[0], o.pos[1], pp[2] + o.pos[2] - p.d.pos[2]]; }
    else { const [hx, hz] = foot(o); np = [ax(o.pos[0], OLD.hw, ROOM.hw, hx), o.pos[1], ax(o.pos[2], OLD.hd, ROOM.hd, hz)]; }
    newPos.set(o, np); return np;
  };
  for (const o of objs) o.pos = place(o).slice();
  for (const o of objs) if (!o.d.world) o.pos = vadd(o.pos, ROFF); // Leo's room sits on the first floor
  for (const o of objs) o.home = { pos: o.pos.slice(), q: qFromYaw(o.d.ry) };
})();

// ---- physics world ----
const world = new CANNON.World({ gravity: new Vec3(0, -9.82, 0), allowSleep: true });
world.broadphase = new CANNON.SAPBroadphase(world); world.solver.iterations = 12;
const matDef = new CANNON.Material('def'), matSoft = new CANNON.Material('soft'), matSlick = new CANNON.Material('slick');
world.defaultContactMaterial.friction = 0.45; world.defaultContactMaterial.restitution = 0.12;
world.addContactMaterial(new CANNON.ContactMaterial(matSoft, matDef, { friction: 0.7, restitution: 0.38, contactEquationStiffness: 1.5e5, contactEquationRelaxation: 5 }));
world.addContactMaterial(new CANNON.ContactMaterial(matSoft, matSoft, { friction: 0.8, restitution: 0.3, contactEquationStiffness: 1e5, contactEquationRelaxation: 6 }));
world.addContactMaterial(new CANNON.ContactMaterial(matSlick, matDef, { friction: 0.035, restitution: 0.1 }));
const matBouncy = new CANNON.Material('bouncy');
const CM = { bd: new CANNON.ContactMaterial(matBouncy, matDef, { friction: 0.6, restitution: 0.78 }), bs: new CANNON.ContactMaterial(matBouncy, matSoft, { friction: 0.7, restitution: 0.5 }), bb: new CANNON.ContactMaterial(matBouncy, matBouncy, { friction: 0.6, restitution: 0.85 }) };
for (const c of Object.values(CM)) world.addContactMaterial(c);
world.addContactMaterial(new CANNON.ContactMaterial(matSlick, matSoft, { friction: 0.2, restitution: 0.3 }));
{ // walls, floors, stairs: grouped into 3 m cells (one static body per cell keeps the broadphase small)
  const cells = new Map();
  for (const b of STATIC_BOXES) {
    const big = Math.max(b[3], b[5]) > 6, key = big ? 'big' + cells.size : Math.floor(b[0] / 4) + ',' + Math.floor(b[1] / 3.2) + ',' + Math.floor(b[2] / 4);
    let body = cells.get(key);
    if (!body) { body = new Body({ type: Body.STATIC, material: matDef, collisionFilterGroup: G.STATIC }); cells.set(key, body); }
    body.addShape(new CANNON.Box(new Vec3(b[3] / 2, b[4] / 2, b[5] / 2)), new Vec3(b[0], b[1], b[2]));
  }
  for (const body of cells.values()) world.addBody(body);
}

// the hill's slopes for rolling, falling and sliding things (the hilltop itself is the flat ground boxes above)
{ const es = 2, x0 = -128, z1 = 232, nx = 129, nz = 181, data = [];
  for (let i = 0; i < nx; i++) { const col = []; for (let j = 0; j < nz; j++) { const x = x0 + i * es, z = z1 - j * es; col.push(x > PLAT.x0 + 1 && x < PLAT.x1 - 1 && z > PLAT.z0 + 1 && z < PLAT.z1 - 1 ? GY0 - 6 : TH(x, z)); } data.push(col); }
  const hb = new Body({ type: Body.STATIC, material: matDef, collisionFilterGroup: G.STATIC });
  hb.addShape(new CANNON.Heightfield(data, { elementSize: es })); hb.position.set(x0, 0, z1); hb.quaternion.setFromEuler(-PI / 2, 0, 0); world.addBody(hb); }
const shapeMat = m => m === 'soft' ? matSoft : m === 'slick' ? matSlick : null;
const ALL = G.STATIC | G.FURN | G.SMALL | G.PLAYER | G.PART | G.HANG | G.DOOR;
function makeBody(o) {
  const p = o.d.phys || {};
  const isPart = o.kind === 'part', isWall = o.kind === 'wall' && !o.d.hangOpt, isStatic = !!o.d.static;
  const dynamic = !isPart && !isWall && !isStatic;
  // real weights: given ones, otherwise from size (small things ~350 kg/m³ of their box, big ones mostly air)
  const vol = Math.max(1e-5, (o.max[0] - o.min[0]) * (o.max[1] - o.min[1]) * (o.max[2] - o.min[2]));
  const mass = dynamic ? (p.mass || (o.solid ? clamp(vol * 60, 3, 150) : clamp(vol * 350, 0.05, 6))) : 0;
  const furn = !!p.furn;
  const grp = isStatic ? G.STATIC : isPart ? (o.d.world ? G.DOOR : G.PART) : isWall ? G.PART : o.d.hangOpt ? G.HANG : furn ? G.FURN : G.SMALL;
  const mask = grp === G.SMALL || grp === G.STATIC ? ALL : grp === G.FURN ? (G.STATIC | G.FURN | G.SMALL | G.HANG | G.DOOR) : grp === G.HANG ? (G.STATIC | G.FURN | G.SMALL | G.PART | G.DOOR | G.PLAYER) : grp === G.DOOR ? (G.SMALL | G.HANG | G.FURN) : (G.SMALL | G.HANG);
  if (o.d.noCollide) { /* decorative part: no collisions */ }
  const b = new Body({ mass, type: dynamic ? Body.DYNAMIC : isStatic ? Body.STATIC : Body.KINEMATIC, material: p.bouncy ? matBouncy : p.slick ? matSlick : p.soft ? matSoft : matDef,
    collisionFilterGroup: o.d.noCollide ? 0 : grp, collisionFilterMask: o.d.noCollide ? 0 : mask, linearDamping: furn ? 0.5 : 0.08, angularDamping: furn ? 0.95 : 0.2, allowSleep: true, sleepSpeedLimit: 0.22, sleepTimeLimit: 0.35 });
  if (furn) b.angularFactor.set(0, 1, 0);
  const shapes = p.shapes || [SB(o.com[0], o.min[1] + (o.max[1] - o.min[1]) / 2, o.com[2], Math.max(0.01, o.max[0] - o.min[0]), Math.max(0.01, o.max[1] - o.min[1]), Math.max(0.01, o.max[2] - o.min[2]))];
  o.shapes = shapes;
  for (const sh of shapes) {
    const shape = sh.t === 'box' ? new CANNON.Box(new Vec3(sh.h[0], sh.h[1], sh.h[2])) : sh.t === 'sph' ? new CANNON.Sphere(sh.r) : new CANNON.Cylinder(sh.r, sh.r, sh.hh * 2, 14);
    const m = shapeMat(sh.m); if (m) shape.material = m;
    const oq = sh.ry ? new CQ().setFromEuler(0, sh.ry, 0) : undefined;
    b.addShape(shape, new Vec3(sh.c[0] - o.com[0], sh.c[1] - o.com[1], sh.c[2] - o.com[2]), oq);
  }
  o.body = b; b.obj = o; o.baseMass = mass; o.baseLD = b.linearDamping; o.furn = furn; o.soft = !!p.soft; o.squashK = p.squash || 0;
  return b;
}
function placeBody(o, pos, q) {
  const b = o.body, c = qrot(q, o.com);
  b.position.set(pos[0] + c[0], pos[1] + c[1], pos[2] + c[2]); b.quaternion.set(q.x, q.y, q.z, q.w);
  b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.previousPosition.copy(b.position); b.interpolatedPosition.copy(b.position);
  b.wakeUp();
}
const originOf = o => { const b = o.body, c = qrot(b.quaternion, o.com); return [b.position.x - c[0], b.position.y - c[1], b.position.z - c[2]]; };
for (const o of objs) {
  makeBody(o); world.addBody(o.body); o.inWorld = true;
  let q = qFromYaw(o.d.ry); if (o.d.rz) { const r = new CQ().setFromEuler(0, 0, o.d.rz); q = new CQ(q.x, q.y, q.z, q.w).mult(r); }
  o.home.q = { x: q.x, y: q.y, z: q.z, w: q.w };
  if (o.kind !== 'part') placeBody(o, o.pos, q);
}

// ---- joints (door, wardrobe doors, chest lid, drawer, page) ----
for (const o of objs) if (o.kind === 'part') {
  const j = o.d.joint; o.joint = { ...j, a: j.start, v: 0, target: null, parent: j.parent !== undefined ? null : (o.d.parent ? byName[o.d.parent] : null) };
  o.joint.parent = o.d.parent ? byName[o.d.parent] : null;
  if (!o.joint.parent && !o.d.world) o.joint.p = vadd(o.joint.p, ROFF);
}
function parentT(o) { const p = o.joint.parent; if (!p) return { pos: [0, 0, 0], q: { x: 0, y: 0, z: 0, w: 1 } }; return { pos: originOf(p), q: p.body.quaternion }; }
function jointWorld(o) {
  const j = o.joint, P = parentT(o); let lp = j.p.slice(), jq = new CQ();
  if (j.type === 'slide') lp = vadd(lp, vsc(j.axis, j.a));
  else jq.setFromAxisAngle(new Vec3(j.axis[0], j.axis[1], j.axis[2]), j.a + (j.yaw || 0));
  const pq = new CQ(P.q.x, P.q.y, P.q.z, P.q.w), wq = pq.mult(jq);
  const wp = vadd(P.pos, qrot(P.q, lp));
  return { pos: wp, q: wq };
}
function syncPart(o, dt) {
  const t = jointWorld(o), b = o.body, c = qrot(t.q, o.com);
  const np = [t.pos[0] + c[0], t.pos[1] + c[1], t.pos[2] + c[2]];
  if (dt) b.velocity.set((np[0] - b.position.x) / dt, (np[1] - b.position.y) / dt, (np[2] - b.position.z) / dt);
  b.position.set(np[0], np[1], np[2]); b.quaternion.copy(t.q);
}
for (const o of objs) if (o.kind === 'part') syncPart(o, 0);
let jointEvent = null; // (o, kind, speed) -> sound hook
function stepJoints(dt) {
  for (const o of objs) {
    if (o.kind !== 'part') continue; const j = o.joint;
    if (j.type === 'flip') { if (j.target !== null) { j.a += Math.sign(j.target - j.a) * Math.min(Math.abs(j.target - j.a), dt * 5.5); if (Math.abs(j.target - j.a) < 1e-3) { j.a = j.target; j.target = null; if (j.a >= PI - 1e-3) j.a = 0; } } syncPart(o, dt); continue; }
    if (j.target !== null) { j.v = clamp((j.target - j.a) * 14, -6, 6); }
    else {
      if (j.drive) j.v += (j.drive - j.v) * Math.min(1, dt * 1.5); else j.v *= Math.exp(-(j.type === 'slide' ? 6 : j.door ? 1.6 : 3) * dt);
      if (o.name === 'chestlid') j.v += (j.a > -1.35 ? 7 : -3) * Math.sin(Math.abs(j.a) + 0.2) * dt * (j.a > -1.35 ? 1 : 1);
    }
    const before = j.a; j.prev = before; j.a += j.v * dt;
    if (j.a < j.min) { j.a = j.min; if (j.v < -0.8 && jointEvent) jointEvent(o, 'knock', -j.v); j.v = -j.v * 0.3; }
    if (j.a > j.max) { j.a = j.max; if (j.v > 0.8 && jointEvent) jointEvent(o, 'knock', j.v); j.v = -j.v * 0.3; }
    if (jointEvent && Math.abs(j.a - before) / Math.max(dt, 1e-4) > 0.5 && j.type === 'hinge') jointEvent(o, 'creak', Math.abs(j.v));
    syncPart(o, dt);
  }
}

// ---- hanging things: wall pivots (coat, hat, backpack, scarf), chain lantern, mobile ----
const hangs = [];
for (const o of objs) if (o.d.hangOpt) {
  const h = o.d.hangOpt, b = o.body;
  const pts = h.points ? h.points.map(p => ({ anchor: p.anchor.slice(), pivot: p.pivot })) : [{ anchor: h.anchor ? h.anchor.slice() : null, pivot: h.pivot }];
  const anchors = [], cons = [];
  for (const pt of pts) {
    const pivotL = vadd(pt.pivot, [0, h.len || 0, 0]);
    let anchorPos;
    if (pt.anchor) anchorPos = o.d.world ? pt.anchor : vadd(pt.anchor, ROFF);
    else { anchorPos = vadd(o.pos, qrot(o.home.q, pt.pivot)); const off = 0.03; if (o.wall === 'R') anchorPos[0] = ROFF[0] + ROOM.hw - off; if (o.wall === 'L') anchorPos[0] = ROFF[0] - ROOM.hw + off; }
    if (h.points) pivotL[1] = pt.pivot[1] + (anchorPos[1] - (o.pos[1] + pt.pivot[1]));
    const anchor = new Body({ type: Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 }); anchor.position.set(anchorPos[0], anchorPos[1], anchorPos[2]); world.addBody(anchor);
    const pl = vsub(pivotL, o.com);
    const con = new CANNON.PointToPointConstraint(b, new Vec3(pl[0], pl[1], pl[2]), anchor, new Vec3(0, 0, 0));
    world.addConstraint(con); anchors.push(anchor); cons.push(con); pt.top = pivotL;
  }
  b.angularDamping = h.chain || h.string ? 0.35 : 0.5; b.linearDamping = 0.08;
  hangs.push({ o, anchor: anchors[0], anchors, cons, pts, h, home: anchors.map(a => [a.position.x, a.position.y, a.position.z]) });
  o.hang = hangs[hangs.length - 1];
}

// ---- player (pushes small things when you walk into them) and the grab hand ----
const player = new Body({ type: Body.KINEMATIC, collisionFilterGroup: G.PLAYER, collisionFilterMask: G.SMALL | G.HANG });
player.addShape(new CANNON.Sphere(0.24)); player.position.set(0, -10, 0); world.addBody(player);
const hand = new Body({ type: Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 }); world.addBody(hand);
let grab = null; // {o, con, carry}
let HAND_FORCE = 330; // newtons: about what one person lifts comfortably (tunable)
function detachHang(h) { if (!h || h.detached) return; h.cons.forEach(c => world.removeConstraint(c)); h.detached = true; h.o.hang = null; h.o.body.wakeUp(); }
function setWellRope() { const o = byName.wellbucket; if (!o || !o.hang && !hangs.find(h => h.o === o)) return; const h = hangs.find(h => h.o === o); h.cons[0].pivotA.y = 0.42 + WELL_ROPE.len - o.com[1]; o.body.wakeUp(); }
function toggleWell() { WELL_ROPE.target = WELL_ROPE.target > 1 ? WELL_ROPE.up : WELL_ROPE.down; }
function grabStart(o, worldPt, carry) {
  if (o.hang && o.hang.h.pick) detachHang(o.hang);
  grabEnd(); activate(o); const b = o.body, l = qinv(b.quaternion, [worldPt[0] - b.position.x, worldPt[1] - b.position.y, worldPt[2] - b.position.z]);
  hand.position.set(worldPt[0], worldPt[1], worldPt[2]);
  // the hand has a fixed strength: light things lift easily, heavy ones only drag, the heaviest barely budge
  const con = new CANNON.PointToPointConstraint(b, new Vec3(l[0], l[1], l[2]), hand, new Vec3(0, 0, 0), Math.min(60 * b.mass + 25, HAND_FORCE));
  world.addConstraint(con); b.wakeUp(); grab = { o, con, carry, ad: b.angularDamping, ld: b.linearDamping }; b.angularDamping = 0.7; b.linearDamping = 0.35;
}
function grabEnd(throwV) {
  if (!grab) return; world.removeConstraint(grab.con); const b = grab.o.body; b.angularDamping = grab.ad; b.linearDamping = grab.ld;
  if (throwV) { b.velocity.set(throwV[0], throwV[1], throwV[2]); b.angularVelocity.set(rr(-4, 4), rr(-4, 4), rr(-4, 4)); }
  b.wakeUp(); grab = null;
}

// ---- cloths: blanket, rug, curtains, the dog's throw ----
const cloths = [];
const BL = { len: 1.26, wid: 1.6, x0: -0.36 };
const blanket = new Cloth(22, 26, BL.len, BL.wid, [0.27, 0.37, 0.22], M.BLANKET); cloths.push(blanket);
const rug = new Cloth(16, 22, 1.15, 1.6, [1, 1, 1], M.RUG); rug.damp = 0.93; rug.r = 0.01; cloths.push(rug);
const curtains = [new Cloth(10, 18, 0.62, 1.5, C.cream, M.CURTAIN), new Cloth(10, 18, 0.62, 1.5, C.cream, M.CURTAIN)]; cloths.push(...curtains);
for (const c of curtains) { c.damp = 0.975; c.r = 0.012; }
const throwCloth = new Cloth(11, 14, 0.55, 0.78, [1, 1, 1], M.PLAID); throwCloth.r = 0.01; cloths.push(throwCloth);
// washing on the line in the back garden
const washing = [[0.7, 0.9, 8, 10, [0.66, 0.22, 0.12], M.SHEET, -7.95], [1.4, 1.05, 13, 10, [0.86, 0.82, 0.7], M.CURTAIN, -7.05], [0.6, 0.72, 7, 9, [0.24, 0.34, 0.52], M.SHEET, -5.4], [0.75, 0.6, 8, 8, [0.85, 0.6, 0.2], M.SHEET, -4.55]].map(([w, h, nx, ny, col, mat, x0]) => {
  const c = new Cloth(nx, ny, w, h, col, mat); c.damp = 0.97; c.r = 0.01; c.line = { x0, w, h }; cloths.push(c); return c; });
// floor mats and table runners: soft cloth too (they replace the stiff flat rugs)
const MATS = objs.filter(o => o.d.flat || o.name === 'd_runner').map(o => {
  const W = o.max[0] - o.min[0], L = (o.max[2] - o.min[2]) - (o.d.flat ? 0.14 : 0);
  const nx = clamp(Math.round(W / 0.12) + 1, 6, 18), ny = clamp(Math.round(L / 0.12) + 1, 6, 28);
  const c = new Cloth(nx, ny, W, L, o.d.flat ? [1, 1, 1] : [0.82, 0.76, 0.62], M.RUG, [1.15, 1.6]); c.damp = 0.955; c.r = 0.009; c.mat = { o, W, L }; c.sleep = false; c.still = 0;
  o.hidden = true; o.clothed = true; if (o.inWorld) { world.removeBody(o.body); o.inWorld = false; } cloths.push(c); return c; });
function layMat(c) { const { o, W, L } = c.mat, p = o.home.pos, ry = o.d.ry || 0, ax = [Math.cos(ry), 0, -Math.sin(ry)], az = [Math.sin(ry), 0, Math.cos(ry)];
  c.layFlat([p[0] - ax[0] * W / 2 - az[0] * L / 2, p[1] + 0.009, p[2] - ax[2] * W / 2 - az[2] * L / 2], ax, az); c.sleep = false; c.still = 0; }
const RUG_HOME = [ROFF[0] - 0.07 * ROOM.hw / OLD.hw, ROFF[2] - 0.17 * ROOM.hd / OLD.hd];
function layCloths() {
  // blanket over the bed
  { const p = originOf(bed), y = qyaw(bed.body.quaternion), c = Math.cos(y), s = Math.sin(y), ax = [c, 0, -s], az = [s, 0, c];
    blanket.layFlat([p[0] + ax[0] * BL.x0 - az[0] * BL.wid / 2, p[1] + BED.mat.y1 + 0.07, p[2] + ax[2] * BL.x0 - az[2] * BL.wid / 2], ax, az); }
  rug.layFlat([RUG_HOME[0] - 0.575, ROFF[1] + 0.012, RUG_HOME[1] - 0.8], [1, 0, 0], [0, 0, 1]);
  // curtains hang from the rod, gathered at the sides
  curtains.forEach((c, k) => {
    const xa = ROFF[0] + (k === 0 ? WIN.x0 - 0.5 : WIN.x1 - 0.12), z0 = ROFF[2] - ROOM.hd + 0.1, y0 = ROFF[1];
    for (let j = 0; j < c.ny; j++) for (let i = 0; i < c.nx; i++) {
      const id = j * c.nx + i, u = i / (c.nx - 1), x = xa + u * 0.62, y = y0 + 2.4 - j / (c.ny - 1) * 1.5, z = z0 + 0.05 + Math.sin(u * TAU * 2.2) * 0.05;
      c.p[id * 3] = x; c.p[id * 3 + 1] = y; c.p[id * 3 + 2] = z; if (j === 0) c.pinTo(id, xa + 0.62 * (0.5 + (u - 0.5) * 0.75), y0 + 2.41, z);
    }
    c.q.set(c.p);
  });
  for (const c of washing) { const { x0, w, h } = c.line;
    for (let j = 0; j < c.ny; j++) for (let i = 0; i < c.nx; i++) { const id = j * c.nx + i, u = i / (c.nx - 1), x = x0 + u * w, y = CLOTHLINE.y - j / (c.ny - 1) * h, z = CLOTHLINE.z + 0.01 * Math.sin(u * 9);
      c.p[id * 3] = x; c.p[id * 3 + 1] = y; c.p[id * 3 + 2] = z; if (j === 0) c.pinTo(id, x, CLOTHLINE.y - 0.01, CLOTHLINE.z); }
    c.q.set(c.p); }
  // the plaid throw over the dog bed's rim
  { const p = originOf(dogbed); throwCloth.layFlat([p[0] - 0.1, p[1] + 0.34, p[2] - 0.3], [0, 0, 1], [1, 0, 0]); }
  for (const c of MATS) layMat(c);
  for (let i = 0; i < 240; i++) for (const c of cloths) { if (c.mat && i > 40) continue; useCols(c); c.step(1 / 60, clothCollide, 4, i / 60); }
}

// cloth colliders: nearby physics shapes and walls/floors, as oriented boxes, per cloth
const STATIC_COLS = STATIC_BOXES.map(b => ({ c: [b[0], b[1], b[2]], r: [1, 0, 0, 0, 1, 0, 0, 0, 1], h: [b[3] / 2, b[4] / 2, b[5] / 2], rad: Math.hypot(b[3], b[4], b[5]) / 2 }));
let clothCols = [];
const colCache = new Map();
function buildClothColliders(c) {
  const cen = c.centroid(), R = 2.2, cols = [];
  for (const sc of STATIC_COLS) { const d = Math.hypot(cen[0] - sc.c[0], cen[1] - sc.c[1], cen[2] - sc.c[2]); if (d < R + sc.rad && sc.rad < 60) cols.push(sc); }
  for (const o of objs) {
    if (!o.shapes || o.name.startsWith('pencil')) continue; const b = o.body;
    if (Math.hypot(cen[0] - b.position.x, cen[1] - b.position.y, cen[2] - b.position.z) > R + 1.5) continue;
    for (const sh of o.shapes) {
      const lc = vsub(sh.c, o.com), wc = vadd([b.position.x, b.position.y, b.position.z], qrot(b.quaternion, lc));
      let q = b.quaternion; if (sh.ry) q = new CQ(q.x, q.y, q.z, q.w).mult(new CQ().setFromEuler(0, sh.ry, 0));
      let h = sh.t === 'box' ? sh.h : [sh.r, sh.hh, sh.r]; let wc2 = wc;
      if (c.mat && h[1] > 0.03 && o !== grab?.o) { h = [h[0], h[1] - 0.015, h[2]]; wc2 = [wc[0], wc[1] + 0.015, wc[2]]; }
      cols.push({ c: wc2, r: qmat(q), h, rad: Math.hypot(h[0], h[1], h[2]) });
    }
  }
  colCache.set(c, cols); return cols;
}
function useCols(c, rebuild = true) { clothCols = rebuild || !colCache.has(c) ? buildClothColliders(c) : colCache.get(c); }
function clothCollide(p, q, k, r) {
  const gy = (p[k] > PLAT.x0 && p[k] < PLAT.x1 && p[k + 2] > PLAT.z0 && p[k + 2] < PLAT.z1) ? GY0 : TH(p[k], p[k + 2]);
  if (p[k + 1] < gy + r) { p[k + 1] = gy + r; q[k] = lerp(q[k], p[k], 0.65); q[k + 2] = lerp(q[k + 2], p[k + 2], 0.65); }
  for (const cc of clothCols) {
    const dx = p[k] - cc.c[0], dy = p[k + 1] - cc.c[1], dz = p[k + 2] - cc.c[2];
    if (dx * dx + dy * dy + dz * dz > (cc.rad + r) * (cc.rad + r)) continue;
    const R = cc.r, lx = R[0] * dx + R[3] * dy + R[6] * dz, ly = R[1] * dx + R[4] * dy + R[7] * dz, lz = R[2] * dx + R[5] * dy + R[8] * dz;
    const hx = cc.h[0] + r, hy = cc.h[1] + r, hz = cc.h[2] + r;
    if (lx <= -hx || lx >= hx || ly <= -hy || ly >= hy || lz <= -hz || lz >= hz) continue;
    const pen = [lx + hx, hx - lx, ly + hy, hy - ly, lz + hz, hz - lz];
    let mi = 3; for (let i = 0; i < 6; i++) if (i !== 2 && pen[i] < pen[mi]) mi = i;
    let nx = lx, ny = ly, nz = lz;
    if (mi === 0) nx = -hx; else if (mi === 1) nx = hx; else if (mi === 3) ny = hy; else if (mi === 4) nz = -hz; else nz = hz;
    p[k] = cc.c[0] + R[0] * nx + R[1] * ny + R[2] * nz; p[k + 1] = cc.c[1] + R[3] * nx + R[4] * ny + R[5] * nz; p[k + 2] = cc.c[2] + R[6] * nx + R[7] * ny + R[8] * nz;
    if (mi === 3) { q[k] = lerp(q[k], p[k], 0.7); q[k + 2] = lerp(q[k + 2], p[k + 2], 0.7); }
  }
}
// carry cloth that rests on a moving piece of furniture
function carryCloth(c, o, prev, region) {
  const b = o.body, np = [b.position.x, b.position.y, b.position.z], nq = b.quaternion;
  if (Math.abs(np[0] - prev.p[0]) + Math.abs(np[1] - prev.p[1]) + Math.abs(np[2] - prev.p[2]) + Math.abs(nq.y - prev.q.y) + Math.abs(nq.w - prev.q.w) < 1e-6) return;
  for (let i = 0; i < c.n; i++) {
    const k = i * 3, l = qinv(prev.q, [c.p[k] - prev.p[0], c.p[k + 1] - prev.p[1], c.p[k + 2] - prev.p[2]]);
    if (Math.abs(l[0]) > region[0] || Math.abs(l[2]) > region[2] || l[1] < region[1]) continue;
    const w = vadd(np, qrot(nq, l)), dx = w[0] - c.p[k], dy = w[1] - c.p[k + 1], dz = w[2] - c.p[k + 2];
    c.p[k] += dx; c.p[k + 1] += dy; c.p[k + 2] += dz; c.q[k] += dx; c.q[k + 1] += dy; c.q[k + 2] += dz;
  }
}
const prevT = o => ({ p: [o.body.position.x, o.body.position.y, o.body.position.z], q: { x: o.body.quaternion.x, y: o.body.quaternion.y, z: o.body.quaternion.z, w: o.body.quaternion.w } });

// ---- rays & picking ----
function screenRay(sx, sy) { const nx = sx * 2 - 1, ny = 1 - sy * 2; const a = mulPt(VIEW.invVP, [nx, ny, -1]), b = mulPt(VIEW.invVP, [nx, ny, 1]); return { ro: a, rd: vnorm(vsub(b, a)) }; }
function mulPt(m, p) { const x = p[0], y = p[1], z = p[2]; const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w]; }
const toLocal = (o, p) => { const b = o.body, l = qinv(b.quaternion, [p[0] - b.position.x, p[1] - b.position.y, p[2] - b.position.z]); return vadd(l, o.com); };
function rayObj(ro, rd, o) {
  const l = toLocal(o, ro), d = qinv(o.body.quaternion, rd);
  let t0 = -1e9, t1 = 1e9; const pad = o.small ? 0.02 : 0.005;
  for (let a = 0; a < 3; a++) {
    if (Math.abs(d[a]) < 1e-9) { if (l[a] < o.min[a] - pad || l[a] > o.max[a] + pad) return -1; continue; }
    let ta = (o.min[a] - pad - l[a]) / d[a], tb = (o.max[a] + pad - l[a]) / d[a]; if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return -1;
  }
  if (t1 < 0) return -1;
  const P = o.mesh.pos, I = o.mesh.idx; let best = -1;
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3;
    const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2];
    const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, det = e1x * hx + e1y * hy + e1z * hz;
    if (det > -1e-10 && det < 1e-10) continue;
    const f = 1 / det, sx = l[0] - P[a], sy = l[1] - P[a + 1], sz = l[2] - P[a + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < 0 || u + v > 1) continue;
    const t = f * (e2x * qx + e2y * qy + e2z * qz); if (t > 0.001 && (best < 0 || t < best)) best = t;
  }
  if (best < 0 && o.small && t0 > 0) return t0 + 0.06;
  return best;
}
function pickAt(sx, sy, withCloth = true, skip = null) {
  const { ro, rd } = screenRay(sx, sy); let best = null;
  for (const o of objs) { if (o === skip || o.hidden) continue; let t = rayObj(ro, rd, o); if (t < 0 || (TP.on && t < TP.back - 0.3)) continue; if (o.small) t -= 0.03; if (!best || t < best.t) best = { t, o }; }
  if (withCloth) for (const c of cloths) { const h = c.pick(ro, rd); if (h && (!best || h.t < best.t + 0.02)) best = { t: h.t, cloth: h, c }; }
  if (best) { best.hit = vadd(ro, vsc(rd, best.t)); best.ro = ro; best.rd = rd; if (TP.on) best.t = Math.max(0.05, best.t - TP.back); }
  return best;
}

// ---- walls (for sliding wall items) ----
const WALLS = { L: { ax: 0, v: ROFF[0] - ROOM.hw, along: 2, c: ROFF[2], lim: ROOM.hd }, R: { ax: 0, v: ROFF[0] + ROOM.hw, along: 2, c: ROFF[2], lim: ROOM.hd },
  B: { ax: 2, v: ROFF[2] - ROOM.hd, along: 0, c: ROFF[0], lim: ROOM.hw }, F: { ax: 2, v: ROFF[2] + ROOM.hd, along: 0, c: ROFF[0], lim: ROOM.hw } };
function wallHit(o, ro, rd) { const w = WALLS[o.wall]; if (Math.abs(rd[w.ax]) < 1e-6) return null; const t = (w.v - ro[w.ax]) / rd[w.ax]; return t > 0 ? vadd(ro, vsc(rd, t)) : null; }
function clampWall(o, p) {
  const w = WALLS[o.wall], half = (o.d.w || 0.3) / 2;
  p[w.along] = clamp(p[w.along], w.c - w.lim + half + 0.05, w.c + w.lim - half - 0.05);
  const h = o.d.h || 0.3, top = o.d.hangOpt ? 0.05 : h / 2, bot = o.d.hangOpt ? h : h / 2;
  p[1] = clamp(p[1], ROFF[1] + 0.15 + bot, ROFF[1] + ROOM.eave - 0.12 - top); p[w.ax] = w.v; return p;
}
function moveWallObj(o, np) {
  if (o.hang) { const a = o.hang.anchor.position, d = vsub(np, [a.x, a.y, a.z]); a.set(np[0], np[1], np[2]); o.body.wakeUp(); return; }
  const old = originOf(o), d = vsub(np, old);
  // things resting on a wall shelf ride along
  for (const r of objs) {
    if (r.kind !== 'floor' || r.body.type !== Body.DYNAMIC || r === o) continue;
    const l = toLocal(o, [r.body.position.x, r.body.position.y, r.body.position.z]);
    if (l[0] > o.min[0] - 0.05 && l[0] < o.max[0] + 0.05 && l[2] > o.min[2] - 0.05 && l[2] < o.max[2] + 0.3 && l[1] > o.min[1] && l[1] < o.max[1] + 0.4) {
      r.body.position.x += d[0]; r.body.position.y += d[1]; r.body.position.z += d[2]; r.body.wakeUp();
    }
  }
  placeBody(o, np, o.body.quaternion);
}

// ---- undo / save / reset ----
const undoStack = [];
function snapshot() {
  return { o: objs.map(o => ({ p: [o.body.position.x, o.body.position.y, o.body.position.z], q: [o.body.quaternion.x, o.body.quaternion.y, o.body.quaternion.z, o.body.quaternion.w], j: o.joint ? o.joint.a : null })),
    h: hangs.map(h => h.anchors.map(a => [a.position.x, a.position.y, a.position.z])), c: cloths.map(c => c.p.slice()) };
}
function restore(s) {
  grabEnd();
  objs.forEach((o, i) => { const v = s.o[i], b = o.body; if (!v) return; b.position.set(v.p[0], v.p[1], v.p[2]); b.quaternion.set(v.q[0], v.q[1], v.q[2], v.q[3]); b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.wakeUp(); if (o.joint && v.j !== null) { o.joint.a = v.j; o.joint.v = 0; o.joint.target = null; } });
  hangs.forEach((h, i) => { const v = s.h[i]; if (v && Array.isArray(v[0])) h.anchors.forEach((a, k) => v[k] && a.position.set(v[k][0], v[k][1], v[k][2])); });
  cloths.forEach((c, i) => { if (s.c[i] && s.c[i].length === c.p.length) { c.p.set(s.c[i]); c.q.set(s.c[i]); } });
  for (const o of objs) if (o.kind === 'part') syncPart(o, 0);
}
function pushUndo() { undoStack.push(snapshot()); if (undoStack.length > 30) undoStack.shift(); }
function undo() { const s = undoStack.pop(); if (s) { restore(s); return true; } return false; }
function layoutData() { const s = snapshot(); return { v: 3, o: Object.fromEntries(objs.map((o, i) => [o.name, s.o[i]])), h: s.h, c: s.c.map(a => Array.from(a, v => +v.toFixed(4))) }; }
function applyLayout(L) {
  if (!L || L.v !== 3 || !L.o) return false;
  restore({ o: objs.map(o => L.o[o.name] || null), h: L.h || [], c: (L.c || []).map(a => Float32Array.from(a)) }); return true;
}
function resetLayout() {
  grabEnd();
  for (const o of objs) { if (o.kind === 'part') { o.joint.a = o.joint.start; o.joint.v = 0; o.joint.target = null; } else placeBody(o, o.home.pos, o.home.q); }
  for (const h of hangs) { h.anchors.forEach((a, k) => a.position.set(...h.home[k])); if (h.detached) { h.cons.forEach(c => world.addConstraint(c)); h.detached = false; h.o.hang = h; } }
  WELL_ROPE.len = WELL_ROPE.target = WELL_ROPE.up; setWellRope();
  for (const o of objs) if (o.kind === 'part') syncPart(o, 0);
  settle(90); layCloths();
}
// reset: one thing, the room you are in, the house, the outdoors, or everything
const RESET_HOOKS = [];
function resetObjs(list) {
  grabEnd(); const set = new Set(list);
  for (const o of list) { if (o.clothed) continue; if (o.kind === 'part') { o.joint.a = o.joint.start; o.joint.v = 0; o.joint.target = null; syncPart(o, 0); } else { if (!o.inWorld) { world.addBody(o.body); o.inWorld = true; } placeBody(o, o.home.pos, o.home.q); } }
  for (const h of hangs) if (set.has(h.o)) { h.anchors.forEach((a, k) => a.position.set(...h.home[k])); if (h.detached) { h.cons.forEach(c => world.addConstraint(c)); h.detached = false; h.o.hang = h; } }
  if (set.has(byName.wellbucket)) { WELL_ROPE.len = WELL_ROPE.target = WELL_ROPE.up; setWellRope(); }
}
function resetScope(scope, where) {
  if (scope === 'all') { resetLayout(); for (const f of RESET_HOOKS) f(null); return 'Everything is back in its place'; }
  let pick, msg;
  const inHouse = p => Math.abs(p[0]) <= HS + 3.2 && Math.abs(p[2]) <= HS + 3.2;
  if (scope === 'sel') { if (!selected) return 'Pick something first (Move things)'; pick = o => o === selected; msg = selected.label + ' is back'; }
  else if (scope === 'house') { pick = o => inHouse(o.home.pos); msg = 'The house is reset'; }
  else if (scope === 'outside') { pick = o => !inHouse(o.home.pos); msg = 'Outside is reset'; }
  else { // the room you're standing in
    const lv = where[1] > FL[2] - 0.3 && where[2] < -GR + 0.1 ? 2 : where[1] > FL[1] - 0.3 ? 1 : 0;
    const hit = a => where[0] >= a.x0 && where[0] <= a.x1 && where[2] >= a.z0 && where[2] <= a.z1;
    const a = AREAS.find(a => !a.out && a.lvl === lv && hit(a)) || (lv === 0 ? AREAS.find(a => a.out && hit(a)) : null);
    if (!a) return 'Stand in a room first';
    pick = o => { const p = o.home.pos, ol = p[1] > FL[2] - 0.3 && p[2] < -GR + 0.1 ? 2 : p[1] > FL[1] - 0.3 ? 1 : 0; return ol === lv && p[0] >= a.x0 - 0.3 && p[0] <= a.x1 + 0.3 && p[2] >= a.z0 - 0.3 && p[2] <= a.z1 + 0.3; };
    msg = a.n + ' is reset';
  }
  const list = objs.filter(o => o.body.type !== Body.STATIC && pick(o)); resetObjs(list);
  if (scope !== 'sel') layCloths();
  for (const f of RESET_HOOKS) f(pick);
  return msg;
}
function settle(n) { for (let i = 0; i < n; i++) { stepJoints(1 / 60); world.step(1 / 60); } for (const o of objs) if (o.body.type === Body.DYNAMIC) { o.body.velocity.scale(0.2, o.body.velocity); } }

// ---- camera ----
const cam = { pos: [0.75, 1.45, 2.4], yaw: 0, pitch: 0, fov: 62 * DEG, anim: null };
function camLook(pos, target, fov) { const d = vnorm(vsub(target, pos)); return { pos: pos.slice(), yaw: Math.atan2(d[0], -d[2]), pitch: Math.asin(clamp(d[1], -1, 1)), fov: fov || cam.fov }; }
function setCam(v) { cam.pos = v.pos.slice(); cam.yaw = v.yaw; cam.pitch = v.pitch; cam.fov = v.fov; }
const camFwd = () => [Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch)];
const L2W = p => vadd(p, ROFF);
const SHOTS = {
  leo: { label: "Leo's room", group: 'Favourites', walk: true, v: () => camLook(L2W([0.9, 1.5, 1.55]), L2W([-2.3, 0.7, -1.4]), 75 * DEG) },
  courtyard: { label: 'Courtyard', walk: true, v: () => camLook([1.2, 1.55, 4.4], [-0.6, 1.6, -3.6], 78 * DEG) },
  gallery: { label: 'Upstairs gallery', walk: true, v: () => camLook([-4.0, FL[1] + 1.55, 4.0], [2.6, FL[1] + 0.4, -3.4], 78 * DEG) },
  hall: { label: 'Hall & stairs', walk: true, v: () => camLook([-3.2, 1.55, 5.9], [3.0, 1.9, 8.2], 75 * DEG) },
  attic: { label: 'Attic loft', walk: true, v: () => camLook([-6.4, FL[2] + 1.5, -6.0], [6.0, FL[2] + 0.6, -6.8], 78 * DEG) },
  front: { label: 'Front of the house', walk: true, v: () => camLook([0, GY + 1.6, 18.6], [0, 2.6, 8.0], 70 * DEG) },
  dog: { label: "Teo's bed", walk: false, v: () => camLook(L2W([0.6, 1.25, 0.2]), L2W([-0.6, 0.15, 1.3]), 62 * DEG) },
  aerial: { label: 'Aerial', walk: false, v: () => camLook([19, 19, 27], [0, 2.5, 0], 55 * DEG) },
  top: { label: 'Ground floor plan', walk: false, plan: true, cut: 'ground', v: () => ({ pos: [0, 30, 0.6], yaw: 0, pitch: -PI / 2 + 0.0005, fov: 46 * DEG }) },
  top1: { label: 'First floor plan', walk: false, plan: true, cut: 'first', v: () => ({ pos: [0, 30, 0.6], yaw: 0, pitch: -PI / 2 + 0.0005, fov: 46 * DEG }) },
  cutaway: { label: 'Cutaway (no roof)', walk: false, plan: true, cut: 'first', v: () => camLook([16, 20, 22], [0, 2, 0], 55 * DEG) },
  plot: { label: 'Whole plot', walk: false, v: () => camLook([0, 38, 46], [0, 0, -2], 60 * DEG) }
};
const ROOM_VIEWS = { Pantry: [-5.6, -4.7, -8.6, -2.6], 'Attic loft': [-6.2, -5.4, 6.0, -7.2], 'Sitting nook': [-5.4, 4.6, -8.6, -1.0], 'Forest balcony': [5.4, -4.6, 8.8, 3.0], 'Linen room': [7.45, -5.4, 6.6, -8.6], 'Upstairs bathroom': [5.6, -5.4, 3.3, -8.6], 'Guest room': [2.6, -5.4, -2.0, -8.6], Utility: [4.3, 5.3, 6.2, 8.7], Bathroom: [6.9, 5.5, 8.7, 8.4], 'Store room': [5.4, 0.9, 8.6, 4.6] };
// a Place for every room: stand in the corner nearest the courtyard and look across the room
for (const a of AREAS) {
  if (a.out || (/walkway|Gallery|Courtyard$|veranda/.test(a.n) && a.n !== 'Courtyard walkway')) continue;
  const key = 'room_' + a.n.replace(/\W+/g, '_');
  if (a.n === 'Courtyard walkway') { SHOTS[key] = { label: 'Courtyard walkway', group: 'Ground floor', walk: true, v: () => camLook([-4.2, 1.55, -4.2], [4.2, 1.2, 3.0], 80 * DEG) }; continue; }
  const y = FL[a.lvl], cx = (a.x0 + a.x1) / 2, cz = (a.z0 + a.z1) / 2;
  const nx = Math.abs(a.x0) < Math.abs(a.x1) ? a.x0 : a.x1, nz = Math.abs(a.z0) < Math.abs(a.z1) ? a.z0 : a.z1;
  const px = nx + Math.sign(cx - nx) * 0.45, pz = nz + Math.sign(cz - nz) * 0.45;
  const tx = 2 * cx - px, tz = 2 * cz - pz;
  const eye = a.lvl === 2 ? 1.45 : 1.6;
  const ov = ROOM_VIEWS[a.n];
  SHOTS[key] = { label: a.n, group: ['Ground floor', 'First floor', 'Attic'][a.lvl], walk: true, v: () => ov ? camLook([ov[0], y + eye, ov[1]], [ov[2], y + 0.8, ov[3]], 80 * DEG) : camLook([px, y + eye, pz], [tx, y + 0.8, tz], 80 * DEG) };
}
Object.assign(SHOTS, {
  o_yard: { label: 'Front yard', walk: true, v: () => camLook([-12, GY + 1.6, 14.0], [2, GY + 1.2, 11], 78 * DEG) },
  o_orchard: { label: 'Orchard and side garden', walk: true, v: () => camLook([-11.3, GY + 1.6, 11.5], [-16, GY + 2.2, -2], 78 * DEG) },
  o_well: { label: 'The well', walk: true, v: () => camLook([11.6, GY + 1.6, 5.4], [14.5, GY + 0.9, 2], 72 * DEG) },
  o_shed: { label: 'Cow shed', walk: true, v: () => camLook([12.2, GY + 1.6, -6.4], [16, GY + 1.0, -13], 76 * DEG) },
  o_garden: { label: 'Back garden', walk: true, v: () => camLook([-1.5, GY + 1.6, -11.8], [4, GY + 0.4, -15.6], 76 * DEG) },
  o_swing: { label: 'Old tree and swing', walk: true, v: () => camLook([10.4, GY + 1.6, 6.2], [13.6, GY + 2.2, 11.6], 78 * DEG) },
  o_terr: { label: 'Terraces', walk: true, v: () => { const p = pointAt(TERR.trail, 40), q = pointAt(TERR.trail + 25 * DEG, 85); return camLook([p[0] + 1.5, TH(p[0] + 1.5, p[1]) + 1.6, p[1]], [q[0], TH(q[0], q[1]) + 1, q[1]], 78 * DEG); } },
  o_pond: { label: 'The pond', walk: true, v: () => camLook([POND.deck[0], POND.deck[1] + 1.55, POND.deck[2]], [POND.x + 6, POND.wy + 0.5, POND.z + 4], 76 * DEG) },
  o_mill: { label: 'Stream and water mill', walk: true, v: () => { const h = MILL.hub, p = [h[0] + MILL.flow[0] * 9 + MILL.perp[0] * 3, h[2] + MILL.flow[2] * 9 + MILL.perp[2] * 3]; return camLook([p[0], TH(p[0], p[1]) + 1.6, p[1]], [h[0], h[1] - 0.6, h[2]], 76 * DEG); } },
  o_fall: { label: 'Waterfall', walk: false, v: () => { const w = WATERFALL.base, d = vnorm([MILL.hub[0] - w[0], 0, MILL.hub[2] - w[2]]); const p = [w[0] + d[0] * 45, w[2] + d[2] * 45]; return camLook([p[0], TH(p[0], p[1]) + 14, p[1]], [WATERFALL.p[0], WATERFALL.p[1], WATERFALL.p[2]], 62 * DEG); } },
  o_marker: { label: 'Stone marker', walk: true, v: () => camLook([MARK.x + 3.5, TH(MARK.x + 3.5, MARK.z + 3) + 1.6, MARK.z + 3], [MARK.x, TH(MARK.x, MARK.z) + 1.1, MARK.z], 74 * DEG) },
  o_look: { label: 'Hilltop lookout', walk: true, v: () => camLook([LOOK.x, TH(LOOK.x, LOOK.z) + 1.85, LOOK.z], [LOOK.x - 120, TH(LOOK.x, LOOK.z) - 25, LOOK.z - 160], 72 * DEG) },
  o_banyan: { label: 'Banyan meadow', walk: true, v: () => camLook([BANYAN.x + 16, BANYAN.y + 1.6, BANYAN.z + 10], [BANYAN.x, BANYAN.y + 4, BANYAN.z], 72 * DEG) },
  o_world: { label: "Leo's world (aerial)", walk: false, v: () => camLook([150, 120, 430], [25, -25, 60], 52 * DEG) }
});
const OUTS = ['front', 'o_banyan', 'o_yard', 'o_orchard', 'o_swing', 'o_well', 'o_shed', 'o_garden', 'o_terr', 'o_pond', 'o_mill', 'o_fall', 'o_marker', 'o_look'];
for (const k of OUTS) SHOTS[k].group = 'Outside';
for (const k of [...OUTS, 'o_world', 'aerial', 'cutaway', 'top', 'top1', 'plot']) { const v = SHOTS[k]; delete SHOTS[k]; SHOTS[k] = v; }
SHOTS.o_world.group = 'Views';
SHOTS.aerial.group = 'Views';
function lerpCam(a, b, t) { let dy = b.yaw - a.yaw; while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU;
  return { pos: [lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t)], yaw: a.yaw + dy * t, pitch: lerp(a.pitch, b.pitch, t), fov: lerp(a.fov, b.fov, t) }; }
const ease = { smooth: t => t * t * (3 - 2 * t), linear: t => t, in: t => t * t, out: t => 1 - (1 - t) * (1 - t) };
function flyTo(v, dur = 1.2, e = 'smooth', onEnd) { cam.anim = { a: { pos: cam.pos.slice(), yaw: cam.yaw, pitch: cam.pitch, fov: cam.fov }, b: v, t: 0, dur, e, onEnd }; }

// ---- only the area around the camera is simulated; far-away things rest, frozen, until you come near ----
function activate(o) { if (!o.inWorld) { world.addBody(o.body); o.inWorld = true; } }
const lvlOf = y => Math.max(0, Math.min(2, Math.floor((y + 0.4) / 3.1)));
function removeBody(o) {
  if (!o.inWorld) return; world.removeBody(o.body); o.inWorld = false;
  // anything resting on it goes to sleep with it, so nothing falls through a missing shelf or table
  for (const q of objs) {
    if (!q.inWorld || q === o || q.body.type !== Body.DYNAMIC || q.hang) continue;
    const l = toLocal(o, [q.body.position.x, q.body.position.y, q.body.position.z]);
    if (l[0] > o.min[0] - 0.05 && l[0] < o.max[0] + 0.05 && l[2] > o.min[2] - 0.05 && l[2] < o.max[2] + 0.05 && l[1] > o.min[1] && l[1] < o.max[1] + 0.6) removeBody(q);
  }
}
const ACT_R = matchMedia('(pointer: coarse)').matches ? 7 : 9; // phones simulate a smaller circle round you
function updateActive(center) {
  const cl = lvlOf(center[1]);
  for (const o of objs) {
    if (o.body.type !== Body.DYNAMIC || o.hang || o.hidden || o.d.joined || o.d.hoisted) continue;
    const b = o.body, d = Math.hypot(b.position.x - center[0], b.position.z - center[2]), ol = lvlOf(b.position.y - o.com[1] + o.min[1]);
    const held = grab && grab.o === o, moving = b.velocity.lengthSquared() > 0.3;
    if (!o.inWorld && (held || (ol === cl && d < ACT_R))) { world.addBody(b); o.inWorld = true; b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.sleep(); }
    else if (o.inWorld && !held && !moving && (ol !== cl || d > ACT_R + 1.5)) removeBody(o);
  }
}
