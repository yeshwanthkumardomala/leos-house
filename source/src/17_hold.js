// ---------- holding things like real hands would (no hands drawn), crumpling paper, and the whiteboard ----------
// A carried thing hangs from its centre on a strength-limited spring and is turned towards a steady angle each physics
// step, so cups stay upright and books stay flat. Heavier things lag and sway; the strength limit means the heaviest
// can only be dragged. Hold R and drag (or two fingers) to turn it, F to bring it close, hold T to wind up a throw.
const HOLD = { qRel: null, uYaw: 0, uPitch: 0, inspect: false, charge: 0, chargeOn: false, pourT: 0, squeeze: 0, drawing: null };
const qYawOf = () => { const f = camFwd(); return new CQ().setFromAxisAngle(new Vec3(0, 1, 0), Math.atan2(f[0], f[2])); };
const sizeOf = o => Math.max(o.max[0] - o.min[0], o.max[1] - o.min[1], o.max[2] - o.min[2]);
function holdBegin() {
  if (!grab || !grab.carry) return; const b = grab.o.body;
  world.removeConstraint(grab.con);    // hold it at its centre of mass instead of wherever it was touched
  grab.con = new CANNON.PointToPointConstraint(b, new Vec3(0, 0, 0), hand, new Vec3(0, 0, 0), Math.min(60 * b.mass + 25, HAND_FORCE));
  world.addConstraint(grab.con); hand.position.copy(b.position);
  HOLD.qRel = qYawOf().inverse().mult(b.quaternion); HOLD.uYaw = 0; HOLD.uPitch = 0; HOLD.inspect = false; HOLD.charge = 0; HOLD.chargeOn = false; HOLD.squeeze = 0;
  b.angularDamping = 0.9; holdUI(true); if (typeof noteSeen === 'function') noteSeen(grab.o.label);
}
// where the held thing should be: a comfortable distance in front, lower for big things, close up when inspecting
function holdTarget() {
  const o = grab.o, f = camFwd(), sz = sizeOf(o), m = o.body.mass;
  let d = 0.36 + sz * 0.55, dn = sz > 0.45 ? -0.42 : -0.14;
  if (HOLD.inspect) { d = 0.24 + sz * 0.4; dn = -0.02; }
  if (HOLD.drawing) return HOLD.drawing.tip;
  const t = performance.now() / 1000, sw = Math.min(1, m / 6) * (keys.has('w') || keys.has('a') || keys.has('s') || keys.has('d') || joy.x || joy.y ? 1 : 0.3);   // heavy things sway as you walk
  const rt = vnorm(vcross(f, [0, 1, 0]));
  if (TP.on) { const by = TP.bodyYaw, fw = [Math.sin(by), 0, -Math.cos(by)]; return vadd(PL.p, vadd(vsc(fw, 0.3 + sz * 0.45), [0, (PL.h < 1.5 ? 0.6 : 0.92) + Math.max(-0.25, f[1] * 0.4) - (sz > 0.45 ? 0.15 : 0) - sw * 0.03 * Math.abs(Math.sin(t * 7)), 0])); }
  return vadd(cam.pos, vadd(vadd(vsc(f, d), [0, dn - sw * 0.03 * Math.abs(Math.sin(t * 7)), 0]), vsc(rt, sw * 0.03 * Math.sin(t * 3.5))));
}
// each physics step: turn the held thing towards its steady angle (a soft servo, weaker for heavy things)
function holdServo() {
  if (!grab || !grab.carry || !HOLD.qRel) return; const b = grab.o.body;
  const qu = new CQ().setFromEuler(HOLD.uPitch, HOLD.uYaw, 0), qT = qYawOf().mult(qu).mult(HOLD.qRel);
  let qe = qT.mult(b.quaternion.inverse()); if (qe.w < 0) { qe.x = -qe.x; qe.y = -qe.y; qe.z = -qe.z; qe.w = -qe.w; }
  const s = Math.sqrt(qe.x * qe.x + qe.y * qe.y + qe.z * qe.z); if (s < 1e-5) return;
  const ang = 2 * Math.atan2(s, qe.w), K = 14 / (1 + b.mass / 3) * (HOLD.hangK || 1), av = b.angularVelocity, k = 0.35;
  av.x += ((qe.x / s) * ang * K - av.x) * k; av.y += ((qe.y / s) * ang * K - av.y) * k; av.z += ((qe.z / s) * ang * K - av.z) * k;
}
function holdUpdate(dt) {
  if (!grab || !grab.carry) { if (HOLD.qRel) { HOLD.qRel = null; holdUI(false); } return; }
  if (!HOLD.qRel) holdBegin();
  const o = grab.o;
  if (HOLD.chargeOn) HOLD.charge = Math.min(1, HOLD.charge + dt / 0.9);
  // pouring: tip a kettle, jug or watering can over a container and it pours
  const up = qrot(o.body.quaternion, [0, 1, 0]);
  if (up[1] < 0.35 && o.c && o.c.water > 0.05 && (HOLD.pourT -= dt) < 0) {
    const p = o.body.position; let best = null, bd = 0.45;
    for (const Y of [...CONTS, KW.sink, ...objs.filter(q => q.garden)]) { if (!Y || Y === o || Y.hidden) continue; const q = Y.body.position, dh = Math.hypot(q.x - p.x, q.z - p.z); if (dh < bd && q.y < p.y) { bd = dh; best = Y; } }
    if (best) { useOn(o, best); HOLD.pourT = 1.2; }
  }
  if (o.paper && keys.has('e')) { HOLD.squeeze += dt; if (Math.random() < dt * 14) sndPaper(0.4 + HOLD.squeeze); if (HOLD.squeeze > 0.55) { crumple(o); HOLD.squeeze = 0; } } else HOLD.squeeze = 0;
}
function holdUI(on) { const b = $('carryBar'); if (b) b.hidden = !(on && isTouch); }
// gentle placing: let go slowly and, if it was nearly upright, stand it up straight
function placeGently() {
  const o = grab.o, b = o.body, up = qrot(b.quaternion, [0, 1, 0]);
  grabEnd(); b.velocity.set(0, Math.min(0, b.velocity.y) * 0.2, 0); b.angularVelocity.set(0, 0, 0);
  if (up[1] > 0.85) { const y = qyaw(b.quaternion); const q = qFromYaw(y); b.quaternion.set(q.x, q.y, q.z, q.w); }
  $('bThrow').hidden = true;
}
function throwCharged() { const k = 0.35 + HOLD.charge * 1.15, o = grab.o, f = camFwd(), m = clamp(Math.sqrt(1.5 / o.body.mass), 0.25, 1.2) * k; grabEnd(vadd(vsc(f, 6.5 * m), [0, 1.1 * m, 0])); HOLD.charge = 0; HOLD.chargeOn = false; $('bThrow').hidden = true; }
// ---- paper: crumple into a ball (E), smooth it out again (E on a ball), tear in two (X) ----
const papers = () => objs.filter(q => q.d.paper);
for (const o of objs) if (o.d.pool) hideObj(o);
function paperOf(kind, id, s = '') { return byName[(kind === 'sheet' ? 'paper' : kind === 'ball' ? 'paperball' : 'paperhalf') + id + s]; }
function swapObj(from, to, offs = [0, 0, 0]) {
  const p = from.body.position, q = from.body.quaternion, wasHeld = grab && grab.o === from;
  hideObj(from); to.hidden = false; if (!to.inWorld) { world.addBody(to.body); to.inWorld = true; }
  to.body.position.set(p.x + offs[0], p.y + offs[1], p.z + offs[2]); to.body.quaternion.copy(q); to.body.velocity.set(0, 0, 0); to.body.angularVelocity.set(0, 0, 0); to.body.wakeUp();
  if (wasHeld) { grabStart(to, [to.body.position.x, to.body.position.y, to.body.position.z], true); holdBegin(); }
}
function crumple(o) {
  const P = o.d.paper;
  if (P.kind === 'sheet') { swapObj(o, paperOf('ball', P.id)); sndPaper(1.6); say('Crumpled into a ball'); }
  else if (P.kind === 'ball') { swapObj(o, paperOf('sheet', P.id)); sndPaper(0.9); say('Smoothed out (a bit wrinkly)'); }
}
function tearPaper(o) {
  const P = o.d.paper; if (P.kind !== 'sheet') return; const a = paperOf('half', P.id, 'a'), b = paperOf('half', P.id, 'b');
  const p = o.body.position, q = o.body.quaternion; swapObj(o, a, qrot(q, [0, 0, 0.08]));
  b.hidden = false; if (!b.inWorld) { world.addBody(b.body); b.inWorld = true; } const pb = vadd([p.x, p.y, p.z], qrot(q, [0, 0, -0.08]));
  b.body.position.set(pb[0], pb[1], pb[2]); b.body.quaternion.copy(q); b.body.velocity.set(0, -0.2, 0); b.body.wakeUp(); sndPaper(1.4); say('Torn in two');
}
function sndPaper(v) {
  const ctx = AUD.ctx; if (!ctx || !S.sound) return; const now = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = AUD.noise; f.type = 'highpass'; f.frequency.value = 2200 + Math.random() * 2500; src.connect(f); f.connect(g); g.connect(AUD.master);
  const d = 0.03 + Math.random() * 0.07 * v; g.gain.setValueAtTime(Math.min(0.5, 0.08 * v), now); g.gain.exponentialRampToValueAtTime(0.0008, now + d); src.start(now, Math.random()); src.stop(now + d + 0.02);
}
RESET_HOOKS.push(pick => { for (const o of papers()) if (!pick || pick(o)) { if (o.d.pool) { if (!o.hidden) hideObj(o); } } });
// ---- the whiteboard: draw with a carried marker, rub out with the duster ----
const WB = (() => {
  const c = L2W([BOARD.lx, BOARD.ly, ROOM.hd - 0.028]), W = 1024, H = Math.round(1024 * BOARD.h / BOARD.w);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  // the board itself: aluminium frame, white surface (uv-mapped to the drawing) and a tray
  const g = new GB(), hw = BOARD.w / 2, hh = BOARD.h / 2, z = c[2];
  g.quad([c[0] + hw, c[1] - hh, z], [c[0] - hw, c[1] - hh, z], [c[0] - hw, c[1] + hh, z], [c[0] + hw, c[1] + hh, z], [0.93, 0.94, 0.95], 47, [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 0, -1]);
  const fc = [0.7, 0.72, 0.75];
  g.box(c[0], c[1] + hh + 0.015, z + 0.01, BOARD.w + 0.06, 0.03, 0.03, fc, M.METAL, { exact: true }); g.box(c[0], c[1] - hh - 0.015, z + 0.01, BOARD.w + 0.06, 0.03, 0.03, fc, M.METAL, { exact: true });
  g.box(c[0] - hw - 0.015, c[1], z + 0.01, 0.03, BOARD.h, 0.03, fc, M.METAL, { exact: true }); g.box(c[0] + hw + 0.015, c[1], z + 0.01, 0.03, BOARD.h, 0.03, fc, M.METAL, { exact: true });
  g.box(c[0], c[1] - hh - 0.04, z - 0.04, BOARD.w * 0.9, 0.012, 0.08, fc, M.METAL, { exact: true }); g.box(c[0], c[1] - hh - 0.025, z - 0.078, BOARD.w * 0.9, 0.025, 0.006, fc, M.METAL, { exact: true });
  sbox(c[0], c[1] - hh - 0.04, z - 0.04, BOARD.w * 0.9, 0.012, 0.08);
  return { c, W, H, cv, ctx, tex, mesh: buildMesh(gl, g), dirty: false, saveT: 0 };
})();
// the tray is a real shelf for the markers
{ const b = new Body({ type: Body.STATIC, collisionFilterGroup: G.STATIC, collisionFilterMask: ALL }); b.addShape(new CANNON.Box(new Vec3(BOARD.w * 0.45, 0.006, 0.04))); b.position.set(WB.c[0], WB.c[1] - BOARD.h / 2 - 0.04, WB.c[2] - 0.04); world.addBody(b);
  const lip = new Body({ type: Body.STATIC, collisionFilterGroup: G.STATIC, collisionFilterMask: ALL }); lip.addShape(new CANNON.Box(new Vec3(BOARD.w * 0.45, 0.0125, 0.003))); lip.position.set(WB.c[0], WB.c[1] - BOARD.h / 2 - 0.025, WB.c[2] - 0.078); world.addBody(lip); }
try { const s = store.get('board1'); if (s) { const im = new Image(); im.onload = () => { WB.ctx.drawImage(im, 0, 0); WB.dirty = true; }; im.src = s; } } catch (e) { }
EXTRA_DRAW.push((prog, shadow) => { if (shadow) return; gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, WB.tex); gl.activeTexture(gl.TEXTURE0); prog.i('uBoard', 9); drawMesh(prog, WB.mesh, ident); });
function boardHit(sx, sy) { // where the screen ray meets the board, as board pixels
  const { ro, rd } = screenRay(sx, sy); if (rd[2] <= 0.01) return null; const t = (WB.c[2] - ro[2]) / rd[2]; if (t < 0 || t > 2.6) return null;
  const p = vadd(ro, vsc(rd, t)), u = (WB.c[0] + BOARD.w / 2 - p[0]) / BOARD.w, v = (WB.c[1] + BOARD.h / 2 - p[1]) / BOARD.h;
  if (u < 0 || u > 1 || v < 0 || v > 1) return null; return { p, x: u * WB.W, y: v * WB.H };
}
function boardStroke(a, b) {
  const o = grab.o, ctx = WB.ctx;
  if (o.d.duster) { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 70; }
  else { const c = o.d.marker.col; ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgb(${c.map(x => Math.round(x * 255)).join(',')})`; ctx.lineWidth = 7; }
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; WB.dirty = true;
  if (Math.random() < 0.3) sndPaper(o.d.duster ? 0.5 : 0.25);
}
function boardTick(dt) {
  if (WB.dirty) { gl.bindTexture(gl.TEXTURE_2D, WB.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, WB.cv); gl.generateMipmap(gl.TEXTURE_2D); WB.dirty = false; WB.saveT = 1.5; }
  if (WB.saveT > 0 && (WB.saveT -= dt) <= 0) { try { store.set('board1', WB.cv.toDataURL('image/png')); } catch (e) { } }
}
function clearBoard() { WB.ctx.clearRect(0, 0, WB.W, WB.H); WB.dirty = true; }
RESET_HOOKS.push(pick => { if (!pick) clearBoard(); });
// pointer: with a marker or the duster in hand, pressing on the board draws instead of looking around
canvas.addEventListener('pointerdown', e => {
  if (!grab || !grab.carry || !(grab.o.d.marker || grab.o.d.duster) || e.button > 0) return;
  const r = canvas.getBoundingClientRect(), h = boardHit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!h) return;
  e.stopImmediatePropagation(); canvas.setPointerCapture(e.pointerId); HOLD.drawing = { last: h, id: e.pointerId, tip: vadd(h.p, [0, 0, -0.04]) };
}, true);
canvas.addEventListener('pointermove', e => {
  const D = HOLD.drawing; if (!D || e.pointerId !== D.id) return; e.stopImmediatePropagation();
  const r = canvas.getBoundingClientRect(), h = boardHit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!h) return;
  boardStroke(D.last, h); D.last = h; D.tip = vadd(h.p, [0, 0, -0.04]);
}, true);
const endDraw = e => { if (HOLD.drawing && e.pointerId === HOLD.drawing.id) { e.stopImmediatePropagation(); HOLD.drawing = null; } };
canvas.addEventListener('pointerup', endDraw, true); canvas.addEventListener('pointercancel', endDraw, true);
// R + drag turns the held thing instead of looking
canvas.addEventListener('pointermove', e => {
  if (!grab || !grab.carry || !keys.has('r') || HOLD.drawing) return; e.stopImmediatePropagation();
  HOLD.uYaw += (e.movementX || 0) * 0.012; HOLD.uPitch = clamp(HOLD.uPitch + (e.movementY || 0) * 0.012, -PI, PI);
}, true);
canvas.addEventListener('wheel', e => { if (!grab || !grab.carry) return; e.stopImmediatePropagation(); e.preventDefault(); HOLD.uYaw += Math.sign(e.deltaY) * 0.2; }, { capture: true, passive: false });
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || !grab || !grab.carry || e.repeat) return; const k = e.key.toLowerCase();
  if (k === 'f') HOLD.inspect = !HOLD.inspect;
  if (k === 'x' && grab.o.d.paper) tearPaper(grab.o);
  if (k === 'e' && grab.o.d.paper && grab.o.d.paper.kind === 'ball') crumple(grab.o);
}, true);
// phones: a small bar while carrying
{ const bar = document.createElement('div'); bar.id = 'carryBar'; bar.hidden = true;
  bar.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:7;display:flex;flex-direction:column;gap:6px';
  for (const [t, f] of [['↻ Turn', () => { HOLD.uYaw += PI / 4; }], ['⤵ Tilt', () => { HOLD.uPitch = HOLD.uPitch > 1 ? 0 : HOLD.uPitch + PI / 4; }], ['🔍 Look', () => { HOLD.inspect = !HOLD.inspect; }],
    ['✊ Crumple', () => { if (grab && grab.o.d.paper) crumple(grab.o); }], ['✂ Tear', () => { if (grab && grab.o.d.paper) tearPaper(grab.o); }], ['⬇ Place', () => { if (grab) placeGently(); }]]) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.k = t.split(' ').pop(); b.onclick = f; bar.appendChild(b); }
  document.body.appendChild(bar); }
window.__H = { HOLD, WB, boardStroke, boardHit, crumple, tearPaper, grabStart, holdBegin, placeGently, byName, get grab() { return grab; } };
