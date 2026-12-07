// ---------- view, rendering, physics loop, input, UI ----------
const VIEW = { vp: m4(), invVP: m4(), proj: m4(), view: m4(), lvp: m4(), aspect: 16 / 9 };
const LEXT = 12.5, ZN = 0.08, ZF = 3000, LOGK = 1;
cam.roll = 0;
VIEW.prevVP = m4(); VIEW.hasPrev = false;
function updateMatrices(time = tSim) {
  if (VIEW.hasPrev) VIEW.prevVP.set(VIEW.vp);
  m4persp(VIEW.proj, cam.fov, VIEW.aspect, ZN, ZF);
  const sh = camShake(time), yaw = cam.yaw + sh[0], pitch = clamp(cam.pitch + sh[1], -1.55, 1.55), roll = (cam.roll || 0) + sh[2];
  const e = vadd(cam.pos, sh[3]), f = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)]; let up = [0, 1, 0];
  if (roll) { const rt = vnorm(vcross(f, [0, 1, 0])), u0 = vcross(rt, f); up = vadd(vsc(u0, Math.cos(roll)), vsc(rt, Math.sin(roll))); }
  m4look(VIEW.view, e, vadd(e, f), up);
  m4mul(VIEW.vp, VIEW.proj, VIEW.view); m4inv(VIEW.invVP, VIEW.vp);
  if (!VIEW.hasPrev || !VIEW.lastPos || vlen(vsub(e, VIEW.lastPos)) > 1.2) { VIEW.prevVP.set(VIEW.vp); VIEW.hasPrev = true; }
  VIEW.lastPos = e.slice();
  // the sun's shadow map covers the house, or follows you outside
  const outside = Math.max(Math.abs(cam.pos[0]), Math.abs(cam.pos[2])) > 12.5, fw = camFwd();
  let c = [0, 3.2, 0.6];
  if (outside) { const cx = cam.pos[0] + fw[0] * 6, cz = cam.pos[2] + fw[2] * 6; c = [cx, Math.round((TH(cx, cz) + 2) * 2) / 2, cz]; }
  // keep the shadow map locked to whole texels as it follows you, so shadow edges never crawl or shimmer
  const upRef = Math.abs(L.sun[1]) > 0.98 ? [0, 0, -1] : [0, 1, 0], fd = vsc(L.sun, -1), rr = vnorm(vcross(fd, upRef)), uu = vcross(rr, fd), tx = 2 * LEXT / (SM.size || 2048);
  const dr = vdot(c, rr), du = vdot(c, uu); c = vadd(c, vadd(vsc(rr, Math.round(dr / tx) * tx - dr), vsc(uu, Math.round(du / tx) * tx - du)));
  const lp = vadd(c, vsc(L.sun, 40)), lv = m4(), lo = m4();
  m4look(lv, lp, c, upRef); m4ortho(lo, -LEXT, LEXT, -LEXT, LEXT, 1, 80); m4mul(VIEW.lvp, lo, lv);
}

// ---- dust puffs ----
const DUST_N = 360, dust = new Float32Array(DUST_N * 4), dustV = new Float32Array(DUST_N * 3); let dustI = 0;
for (let i = 0; i < DUST_N; i++) dust[i * 4 + 3] = 9;
const dustVAO = gl.createVertexArray(), dustVB = gl.createBuffer();
gl.bindVertexArray(dustVAO); gl.bindBuffer(gl.ARRAY_BUFFER, dustVB); gl.bufferData(gl.ARRAY_BUFFER, dust, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
function puff(p, n, strength) {
  for (let k = 0; k < n; k++) { const i = dustI++ % DUST_N, a = Math.random() * TAU, s = (0.15 + Math.random() * 0.35) * strength;
    dust[i * 4] = p[0] + Math.cos(a) * 0.05; dust[i * 4 + 1] = p[1] + 0.02; dust[i * 4 + 2] = p[2] + Math.sin(a) * 0.05; dust[i * 4 + 3] = 0;
    dustV[i * 3] = Math.cos(a) * s; dustV[i * 3 + 1] = 0.05 + Math.random() * 0.25 * strength; dustV[i * 3 + 2] = Math.sin(a) * s; }
}
function stepDust(dt) {
  for (let i = 0; i < DUST_N; i++) { if (dust[i * 4 + 3] > 1.5) continue; const k = Math.exp(-dt * 2.2);
    dustV[i * 3] *= k; dustV[i * 3 + 1] = dustV[i * 3 + 1] * k + dt * 0.03; dustV[i * 3 + 2] *= k;
    dust[i * 4] += dustV[i * 3] * dt; dust[i * 4 + 1] += dustV[i * 3 + 1] * dt; dust[i * 4 + 2] += dustV[i * 3 + 2] * dt; dust[i * 4 + 3] += dt * 0.7; }
}

// ---- rendering ----
const ident = m4(); m4model(ident, 0, 0, 0, 0);
const segM = m4();
let selected = null, hover = null;
function drawMesh(prog, mesh, model) { prog.m('uModel', model); gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0); }
const skyM = m4();
const FRUST = [new Float32Array(4), new Float32Array(4), new Float32Array(4), new Float32Array(4), new Float32Array(4), new Float32Array(4)];
function updateFrustum() {
  const m = VIEW.vp, row = r => [m[r], m[4 + r], m[8 + r], m[12 + r]], r0 = row(0), r1 = row(1), r2 = row(2), r3 = row(3);
  [[1, r0], [-1, r0], [1, r1], [-1, r1], [1, r2], [-1, r2]].forEach(([sg, r], i) => { const p = FRUST[i]; for (let k = 0; k < 4; k++) p[k] = r3[k] + sg * r[k]; const l = Math.hypot(p[0], p[1], p[2]); for (let k = 0; k < 4; k++) p[k] /= l; });
}
for (const o of objs) o.rad = 0.5 * Math.hypot(o.max[0] - o.min[0], o.max[1] - o.min[1], o.max[2] - o.min[2]) + 0.05;
function visible(o, shadowPass) {
  const b = o.body, x = b.position.x, y = b.position.y, z = b.position.z;
  const dc = Math.hypot(x - cam.pos[0], y - cam.pos[1], z - cam.pos[2]);
  if (shadowPass) return dc < (o.rad > 0.6 ? 26 : 14);
  if (o.rad < 0.3 && dc > 45) return false;
  for (const p of FRUST) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -o.rad - 0.3) return false;
  return true;
}
const EXTRA_DRAW = [], TRAVEL = { fn: null }, PRESTEP = [], WIND = { now: 0 };
function drawScene(prog, shadowPass) {
  if (!shadowPass) { prog.f('uHi', 0).f('uFlut', 0); m4model(skyM, cam.pos[0], 0, cam.pos[2], 0); drawMesh(prog, meshSky, skyM); }
  drawMesh(prog, meshRoom, ident); drawMesh(prog, meshGrounds, ident); if (!shadowPass) { drawMesh(prog, meshTerr, ident); drawMesh(prog, meshFar, ident); }
  if (shadowPass || S.roof) drawMesh(prog, meshRoof, ident);
  for (const o of objs) {
    if (o.hidden || !visible(o, shadowPass)) continue;
    if (!shadowPass) { prog.f('uHi', o === selected && !CINE.busy ? 0.55 + 0.25 * Math.sin(performance.now() / 180) : o === hover ? 0.3 : 0); prog.f('uFlut', o.kind === 'wall' ? flutter : 0); prog.f('uOff', o.off ? 1 : 0); }
    if (o.tintC && !shadowPass) prog.f('uTint', ...o.tintC); drawMesh(prog, o.mesh, o.model); if (o.tintC && !shadowPass) prog.f('uTint', 0, 0, 0, 0);
  }
  if (!shadowPass) { prog.f('uHi', 0).f('uFlut', 0).f('uOff', 0); drawContents(prog); drawLife(prog); }
  drawPages(prog); for (const f of EXTRA_DRAW) f(prog, shadowPass);
  for (const h of hangs) { // chain links / string
    if ((!h.h.chain && !h.h.string) || h.detached) continue;
    h.anchors.forEach((an, k) => {
      const a = [an.position.x, an.position.y, an.position.z], b = vadd([h.o.body.position.x, h.o.body.position.y, h.o.body.position.z], qrot(h.o.body.quaternion, vsub(h.pts[k].pivot, h.o.com)));
      if (h.h.string) { m4seg(segM, b, a, 0.004); drawMesh(prog, strMesh, segM); return; }
      const n = Math.max(4, Math.round(vlen(vsub(b, a)) / 0.07)); for (let i = 0; i < n; i++) { const p0 = vadd(a, vsc(vsub(b, a), i / n)), p1 = vadd(a, vsc(vsub(b, a), (i + 1) / n)); m4seg(segM, p0, p1, i % 2 ? 0.012 : 0.022); drawMesh(prog, segMesh, segM); }
    });
  }
  for (const c of cloths) { if (!shadowPass) prog.f('uHi', (clothDrag && clothDrag.c === c) ? 0.35 : 0); prog.m('uModel', ident); gl.bindVertexArray(c.vao); gl.drawElements(gl.TRIANGLES, c.count, gl.UNSIGNED_INT, 0); }
  if (!shadowPass) for (const c of [rug, throwCloth]) { // tassel fringe on the short ends
    const k0 = c.centroid(); if (Math.hypot(k0[0] - cam.pos[0], k0[1] - cam.pos[1], k0[2] - cam.pos[2]) > 9) continue;
    for (const j of [0, c.ny - 1]) for (let i = 0; i < c.nx; i++) { const a = (j * c.nx + i) * 3, b = ((j === 0 ? 1 : j - 1) * c.nx + i) * 3, P = c.p;
      const p = [P[a], P[a + 1], P[a + 2]], d = vnorm([P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]]), e = vadd(p, [d[0] * 0.05, d[1] * 0.05 - 0.012, d[2] * 0.05]);
      m4seg(segM, p, e, 0.005); drawMesh(prog, strMesh, segM); } }
}
let flutter = 0;
function quad(fb, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function render(time) {
  const W = canvas.width, H = canvas.height; VIEW.aspect = W / H;
  makeTargets(W, H, QUAL[S.quality].msaa); makeShadow(QUAL[S.quality].sm); updateMatrices(time); updateFrustum();
  gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, SM.fb); gl.viewport(0, 0, SM.size, SM.size); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2.0);
  progShadow.use().m('uLVP', VIEW.lvp).f('uCut', CUT[S.cut] || 1e9); drawScene(progShadow, true); gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFB()); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const lamps = nearestLamps();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, SM.tex);
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, VEG.field || null); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, DET); gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, KC.tex); gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, EASEL.tex); gl.activeTexture(gl.TEXTURE0);
  const setMainU = p => { p.m('uVP', VIEW.vp).m('uLVP', VIEW.lvp).i('uShadow', 0).f('uSmSize', SM.size).f('uLExt', LEXT).f('uTime', time).f('uWind', S.wind).f('uDap', L.dap).f('uLogK', LOGK)
    .f('uNight', L.night).f('uRain', L.rain).f('uFog', L.fog).f('uSkyExp', L.skyExp).f('uLampFl', L.lampFl).f('uPaint', Math.min(1.2, S.stroke)).f('uCut', CUT[S.cut] || 1e9).f('uSeason', SEASON_ID[S.season] || 0)
    .v3('uSun', L.sun).v3('uSunC', L.sunC).v3('uSky', L.sky).v3('uAmb', L.amb).v3('uCam', cam.pos)
    .v3('uTop', L.top).v3('uHor', L.hor).v3('uCloud', L.cloud).v3('uFar', L.far).v3('uMid', L.mid).v3('uNear', L.near).v3('uMist', L.mist)
    .i('uDet', 6).i('uBoard', 9).i('uKolam', 10).i('uPaintTex', 11).f('uKolamR', KOLAM.x0, KOLAM.z0, KOLAM.size, KOLAM.y).v3('uWallO', BUILD.paint.wallO).v3('uWallI', BUILD.paint.wallI).v3('uRoofT', BUILD.paint.roof).f('uDetail', S.quality === 'low' ? 0.7 : 1).i('uField', 4).f('uFR', ...(VEG.FR || [0, 0, 1, 0])).f('uFN', ...(VEG.FN || [1, 1]));
    p.v3v('uSplash', SPLASH).f('uPond', POND.x, POND.z, POND.R, POND.wy + LIFE.pondRise).f('uToon', LOOKCFG.toon * S.bands).v3('uShTint', LOOKCFG.shadowTint).f('uShTintK', LOOKCFG.shadowTintK).f('uRim', LOOKCFG.rim).v3('uShHue', L.shHue).v3('uLitHue', L.litHue).v3('uRimC', L.rimC).f('uArc', L.arc);
    p.v3v('uLampP', lamps.p).v3v('uLampC', lamps.c); p.m('uModel', ident); return p; };
  const pm = setMainU(progMain.use());
  drawScene(pm, false);
  drawVeg(setMainU); pm.use();
  // dust puffs
  gl.bindBuffer(gl.ARRAY_BUFFER, dustVB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dust);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  progPt.use().m('uVP', VIEW.vp).f('uRes', W, H).f('uLogK', LOGK).v3('uCol', vadd(sc3(L.sunC, 0.08), sc3(L.amb, 1.5)));
  gl.bindVertexArray(dustVAO); gl.drawArrays(gl.POINTS, 0, DUST_N);
  gl.depthMask(true); gl.disable(gl.BLEND); drawPollen(W, H, time); drawSpray(W, H, time); drawSprayPts(W, H); drawDrops(W, H); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(emptyVAO);
  resolveScene();
  const depthU = p => p.m('uInvVP', VIEW.invVP).f('uLogK', LOGK).f('uNear', ZN).f('uFar', ZF);
  // painterly: kuwahara pass
  if (S.paint > 0.04) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT.color);
  progKuw.use().i('uScene', 0).f('uMixK', clamp(S.paint, 0, 1)).f('uRes', W, H).f('uBrush', Math.min(S.brush, QUAL[S.quality].brush + (S.brush > 2 ? 1 : 0))); quad(RT.fp, W, H); }
  // lens: depth of field, then motion blur (ping-pong between the paint and lens targets)
  let cur = S.paint > 0.04 ? RT.paint : RT.color;
  const swap = () => cur === RT.paint ? [RT.fl, RT.lens] : [RT.fp, RT.paint];
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, RT.depth); gl.activeTexture(gl.TEXTURE0);
  const dof = lensDof(H);
  if (dof) { const [fb, tx] = swap(); gl.bindTexture(gl.TEXTURE_2D, cur);
    depthU(progDof.use()).i('uScene', 0).i('uDepth', 1).f('uRes', W, H).f('uK', dof.k).f('uFocus', dof.focus).f('uMaxR', dof.maxR); quad(fb, W, H); cur = tx; }
  if (S.mblur) { const [fb, tx] = swap(); gl.bindTexture(gl.TEXTURE_2D, cur);
    depthU(progMB.use()).i('uScene', 0).i('uDepth', 1).f('uRes', W, H).m('uPrevVP', VIEW.prevVP).f('uShutter', 0.5); quad(fb, W, H); cur = tx; }
  // glow: soft bright pass, six downsamples, then tent upsamples added back up the chain
  const bl = RT.bl; gl.bindTexture(gl.TEXTURE_2D, RT.color);
  progDown.use().i('uTex', 0).f('uTexel', 1 / W, 1 / H).f('uFirst', 1); quad(bl[0].f, bl[0].w, bl[0].h);
  progDown.f('uFirst', 0);
  for (let i = 1; i < bl.length; i++) { gl.bindTexture(gl.TEXTURE_2D, bl[i - 1].t); progDown.f('uTexel', 1 / bl[i - 1].w, 1 / bl[i - 1].h); quad(bl[i].f, bl[i].w, bl[i].h); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); progUp.use().i('uTex', 0);
  for (let i = bl.length - 1; i > 0; i--) { gl.bindTexture(gl.TEXTURE_2D, bl[i].t); progUp.f('uTexel', 1 / bl[i].w, 1 / bl[i].h); quad(bl[i - 1].f, bl[i - 1].w, bl[i - 1].h); }
  gl.disable(gl.BLEND);
  // light shafts at half resolution, then a depth-aware blur
  const rays = L.rays * (QUAL[S.quality].rays > 0 ? 1 : 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT.depth); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, SM.tex);
  depthU(progShaft.use()).i('uDepth', 0).i('uShadow', 1).m('uLVP', VIEW.lvp).v3('uCam', cam.pos).v3('uSun', L.sun).v3('uSunC', L.sunC).f('uRes', RT.hw, RT.hh)
    .f('uSteps', QUAL[S.quality].rays).f('uRays', rays).f('uTime', time).f('uDap', L.dap).f('uLExt', LEXT).f('uWind', S.wind).f('uFog', L.fog || 0); quad(RT.fs1, RT.hw, RT.hh);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, RT.depth); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT.sh1);
  depthU(progShBlur.use()).i('uTex', 0).i('uDepth', 1).f('uTexel', 1 / RT.hw, 1 / RT.hh); quad(RT.fs2, RT.hw, RT.hh);
  // soft shadowing in creases (off on Low)
  const aoOn = S.quality !== 'low' && !S.noAO;
  if (aoOn) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT.depth);
    depthU(progAO.use()).i('uDepth', 0).m('uVP', VIEW.vp).f('uRes', RT.hw, RT.hh).f('uRad', 0.9).f('uTime', time).f('uSamp', S.quality === 'high' ? 12 : 7); quad(RT.fa1, RT.hw, RT.hh);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, RT.depth); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT.ao1);
    depthU(progShBlur.use()).i('uTex', 0).i('uDepth', 1).f('uTexel', 1 / RT.hw, 1 / RT.hh); quad(RT.fa2, RT.hw, RT.hh); }
  // final: brush strokes, ink, shafts, glow, tone and grade
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, RT.depth);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, bl[0].t);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, RT.sh2);
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, RT.ao2);
  depthU(progFinal.use()).i('uScene', 0).i('uDepth', 1).i('uBloom', 2).i('uShafts', 3).i('uAO', 4).f('uAOk', aoOn ? 0.85 : 0)
    .v3('uCam', cam.pos).v3('uSun', L.sun).v3('uSunC', L.sunC).f('uRes', W, H).f('uInk', S.ink == null ? LOOKCFG.ink : S.ink)
    .f('uStroke', S.stroke * S.paint * (H / 720)).f('uSharp', (PERF.scale < 0.95 ? 0.06 : 0.14) * (1 - clamp(S.paint, 0, 1))).f('uGrain', S.grain).f('uSat', S.sat * (GRADES[S.grade] || GRADES.natural).s).f('uExpo', S.expo).f('uBloomI', S.bloom * 0.16)
    .f('uTime', time).f('uWarm', S.warm).f('uMotes', L.day * (1 - L.rain * 0.6)).f('uFlash', L.flash * 0.6);
  const G = S.style === 'arcane' && S.grade === 'natural' ? L.grade : GRADES[S.grade] || GRADES.natural; progFinal.v3('uShT', G.sh).v3('uHiT', G.hi).v3('uLift', G.lift).f('uContr', G.c).f('uBW', G.bw).f('uBars', letterBars(W, H));
  quad(null, W, H); gl.activeTexture(gl.TEXTURE0);
}
const CUT = { all: 1e9, first: FL[2] - 0.35, ground: FL[1] - 0.45, attic: 1e9 };
const LAMP_P = new Float32Array(18), LAMP_C = new Float32Array(18);
function nearestLamps() {
  const list = [];
  for (const o of objs) if (o.lamp && !o.off && !o.hidden) list.push({ p: worldPt(o, o.lamp), k: o.d.lampK || (o === lanternObj ? 1 : o === hangLantern ? 0.8 : 0.6) });
  for (const p of HOUSE_LAMPS) list.push({ p, k: 0.55 });
  for (const l of list) l.d = Math.hypot(l.p[0] - cam.pos[0], (l.p[1] - cam.pos[1]) * 1.6, l.p[2] - cam.pos[2]);
  list.sort((a, b) => a.d - b.d);
  const d7 = list[6] ? list[6].d : 1e9; // a lamp fades out as the 7th-nearest comes as close, so swaps never pop
  for (let i = 0; i < 6; i++) { const l = list[i]; if (!l) { LAMP_C.fill(0, i * 3, i * 3 + 3); continue; } LAMP_P.set(l.p, i * 3); const f = l.k * clamp(1.4 - l.d / 18, 0, 1) * clamp((d7 - l.d) / 2, 0, 1); LAMP_C.set([L.lampC[0] * f, L.lampC[1] * f, L.lampC[2] * f], i * 3); }
  return { p: LAMP_P, c: LAMP_C };
}
const worldPt = (o, l) => vadd([o.body.position.x, o.body.position.y, o.body.position.z], qrot(o.body.quaternion, vsub(l, o.com)));

// ---- sizing ----
let recRes = null;
function aspectVal() { if (S.aspect === 'fit') return innerWidth / innerHeight; const [a, b] = S.aspect.split(':').map(Number); return a / b; }
function resize() {
  const a = aspectVal(), vw = innerWidth, vh = innerHeight; let w = vw, h = vw / a; if (h > vh) { h = vh; w = vh * a; }
  const st = $('stage'); st.style.width = w + 'px'; st.style.height = h + 'px';
  let ph, pw;
  if (recRes) { ph = recRes; pw = Math.round(recRes * a); if (a < 1) { pw = recRes; ph = Math.round(recRes / a); } }
  else { const dpr = Math.min(devicePixelRatio || 1, 2), cap = Math.round(QUAL[S.quality].h * PERF.scale); if (a >= 1) { ph = Math.min(Math.round(h * dpr), cap); pw = Math.round(ph * a); } else { pw = Math.min(Math.round(w * dpr), cap); ph = Math.round(pw / a); } }
  pw += pw & 1; ph += ph & 1; if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
}
addEventListener('resize', resize);

// ---- physics events: sounds, dust, squish ----
const SOFTS = new Set(['pillow', 'dogcushion', 'bone', 'coat', 'scarf', 'backpack', 'dogbed', 'bed']);
const CLINKS = new Set(['jar1', 'jar2', 'shelfjar', 'lantern', 'hanglantern', 'pencils']);
for (const o of objs) if (o.body.type === Body.DYNAMIC) o.body.addEventListener('collide', e => {
  if (!started) return;
  const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v < 0.5) return;
  const other = e.body.obj; const kind = o.sndKind || (SOFTS.has(o.name) || (other && SOFTS.has(other.name)) ? 'soft' : CLINKS.has(o.name) ? 'clink' : 'wood');
  sndHit(v * (o.small ? 1 : 1.4), kind, o.name);
  if (o.squashK) o.squash = Math.min(o.squashK, o.squash + v * 0.08);
  if (other && other.squashK) other.squash = Math.min(other.squashK, other.squash + v * 0.05);
  if (v > 1.3 && (!other || !SOFTS.has(other.name))) puff([o.body.position.x, o.body.position.y - (o.com[1] - o.min[1]), o.body.position.z], Math.min(20, Math.round(v * 4)), Math.min(2, v * 0.5));
});
jointEvent = (o, kind, speed) => { if (kind === 'knock') sndHit(speed * 1.2, 'wood', o.name); else if (o.joint.door || o.name.startsWith('wdoor')) sndCreak(speed); };

// ---- input ----
const keys = new Set(); let mode = 'walk', lookT = null;
let drag = null, clothDrag = null, started = false;
const joy = { x: 0, y: 0, id: null }, upDown = { v: 0 };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const k = e.key.toLowerCase(); keys.add(k);
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (undo()) toast('Undone'); return; }
  if (k === 'r') rotateSel(1); if (k === 'f') rotateSel(-1); if (k === 'v') setCamMode(camMode === 'walk' ? 'fly' : 'walk');
  if (k === 'escape') { select(null); if (grab && grab.carry) dropCarry(); }
  if (k === 'm') setMode(mode === 'walk' ? 'move' : 'walk');
  if (k === 'p') togglePause();
  if (k === 'k') cineAddKey(); if (k === 'enter' && e.shiftKey) cinePlay();
  if (k === 't' && grab && grab.carry && !e.repeat) { HOLD.chargeOn = true; HOLD.charge = 0; }
  if (k === 'g') { if (grab && grab.carry) dropCarry(); else tryCarry(0.5, 0.5); }
  const sk = Object.keys(SHOTS); if (k >= '0' && k <= '9') { const i = k === '0' ? 9 : +k - 1; if (sk[i]) goPlace(sk[i]); }
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys.delete(k); if (k === 't' && HOLD.chargeOn && grab && grab.carry) throwCharged(); });
addEventListener('blur', () => keys.clear());
function evPos(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
const pointers = new Map(); let pinch = null;
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { if (drag && drag.type !== 'look') endDrag(true); const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), y: (a.y + b.y) / 2, fov: S.fov }; drag = null; return; }
  const [sx, sy] = evPos(e); cam.anim = null; playing = false;
  if (cinePickTap(sx, sy)) { pointers.delete(e.pointerId); return; }
  if (!CINE.busy && CINE.play) cineStop();
  if (e.button === 2 || e.button === 1) { setCamMode('fly'); drag = { type: 'pan', x: e.clientX, y: e.clientY }; canvas.classList.add('drag'); return; }
  if (mode === 'move' && e.button === 0) {
    const h = pickAt(sx, sy);
    if (h && h.cloth) { pushUndo(); const c = h.c; c.grab = h.cloth.i; c.target = h.cloth.hit.slice(); clothDrag = { c };
      drag = { type: 'cloth', c, plane: { p: h.cloth.hit, n: vnorm(vsc(camFwd(), -1)) } }; select(null); canvas.classList.add('drag'); return; }
    if (h && h.o && h.o.name === 'wellcrank') { toggleWell(); drag = { type: 'none' }; return; }
    if (h && h.o && h.o.body.type !== Body.STATIC) {
      const o = h.o; select(o); pushUndo();
      if (o.kind === 'part') { drag = jointDragStart(o, h); drag.x = e.clientX; drag.y = e.clientY; canvas.classList.add('drag'); return; }
      if (o.kind === 'wall') { const p = wallHit(o, h.ro, h.rd) || h.hit, base = o.hang ? [o.hang.anchor.position.x, o.hang.anchor.position.y, o.hang.anchor.position.z] : originOf(o); drag = { type: 'wall', o, off: vsub(base, p) }; canvas.classList.add('drag'); return; }
      if (o.furn || (o.solid && !o.small)) {
        const y0 = h.hit[1], org = originOf(o);
        activate(o); drag = { type: 'furn', o, y0, off: [org[0] - h.hit[0], 0, org[2] - h.hit[2]], target: null, hit: h.hit };
      } else { grabStart(o, h.hit, false); drag = { type: 'grab', o, plane: { p: h.hit, n: vnorm(vsc(camFwd(), -1)) } }; }
      drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.hit = h.hit;
      canvas.classList.add('drag'); return;
    }
  }
  const lt = lookT || cam; drag = { type: 'look', x: e.clientX, y: e.clientY, yaw: lt.yaw, pitch: lt.pitch, moved: 0, sx, sy };
});
function planeHit(ro, rd, pl) { const dn = vdot(rd, pl.n); if (Math.abs(dn) < 1e-5) return null; const t = vdot(vsub(pl.p, ro), pl.n) / dn; return t > 0 ? vadd(ro, vsc(rd, t)) : null; }
function clampInRoom(p) { p[0] = clamp(p[0], -1200, 1200); p[2] = clamp(p[2], -1200, 1200); const t = TH(p[0], p[2]); p[1] = clamp(p[1], (Math.abs(p[0]) < HS + 0.5 && Math.abs(p[2]) < HS + 0.5) ? -0.55 : t + 0.02, t + 40); return p; }
function jointDragStart(o, h) {
  const j = o.joint;
  if (j.type === 'flip') { j.target = j.a < 0.1 ? PI : 0; return { type: 'none' }; }
  const P = parentT(o), hingeW = vadd(P.pos, qrot(P.q, j.p)), axW = qrot(P.q, j.axis);
  if (j.type === 'slide') { return { type: 'joint', o, hingeW, axW, off: j.a - vdot(vsub(h.hit, hingeW), axW), moved: 0, plane: { p: h.hit, n: vnorm(vsc(camFwd(), -1)) } }; }
  const ref = vsub(h.hit, hingeW), u = vnorm(vsub(ref, vsc(axW, vdot(ref, axW)))), w = vcross(axW, u);
  return { type: 'joint', o, hingeW, axW, u, w, a0: j.a, moved: 0, plane: { p: h.hit, n: axW } };
}
canvas.addEventListener('pointermove', e => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y), y = (a.y + b.y) / 2;
    setFov(clamp(pinch.fov * pinch.d / d, 10, 100)); if (camMode === 'fly') cam.pos[1] += (pinch.y - y) * 0.006; pinch.y = y; return;
  }
  const [sx, sy] = evPos(e);
  if (!drag) { if (mode === 'move' && e.pointerType === 'mouse') { const h = pickAt(sx, sy, false); hover = h && h.o ? h.o : null; canvas.classList.toggle('over', !!h); } return; }
  if (drag.type === 'pan') {
    const f = camFwd(), rt = vnorm(vcross(f, [0, 1, 0])), up = vcross(rt, f), k = 0.006 * (1 + Math.max(0, cam.pos[1] - 3) * 0.15);
    cam.pos = flyMove(cam.pos, vadd(cam.pos, vadd(vsc(rt, -(e.clientX - drag.x) * k), vsc(up, (e.clientY - drag.y) * k)))); drag.x = e.clientX; drag.y = e.clientY; return;
  }
  if (drag.type === 'look') {
    const k = 0.0042 * (cam.fov / (64 * DEG)) * (S.look || 1);
    lookT = { yaw: drag.yaw - (e.clientX - drag.x) * k * (isTouch ? 1.2 : 1), pitch: clamp(drag.pitch - (e.clientY - drag.y) * k, -1.5, 1.5) };
    if (!S.smoothTurn) { cam.yaw = lookT.yaw; cam.pitch = lookT.pitch; lookT = null; }
    drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y)); return;
  }
  if (drag.x !== undefined && (drag.type === 'grab' || drag.type === 'furn')) drag.moved = Math.max(drag.moved || 0, Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y));
  const { ro, rd } = screenRay(sx, sy);
  if (drag.type === 'cloth') { const p = planeHit(ro, rd, drag.plane); if (p) drag.c.target = clampInRoom(p, 0.02); return; }
  if (drag.type === 'grab') { const p = planeHit(ro, rd, drag.plane); if (p) { clampInRoom(p); drag.want = p; setHand(p); } return; }
  if (drag.type === 'wall') { const p = wallHit(drag.o, ro, rd); if (p) moveWallObj(drag.o, clampWall(drag.o, vadd(p, drag.off))); return; }
  if (drag.type === 'furn') { const t = (drag.y0 - ro[1]) / rd[1]; if (t > 0) { const p = vadd(ro, vsc(rd, Math.min(t, 40))); drag.target = [p[0] + drag.off[0], p[2] + drag.off[2]]; } return; }
  if (drag.type === 'joint') {
    drag.moved = Math.max(drag.moved || 0, Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y));
    const j = drag.o.joint;
    if (j.type === 'slide') { const p = planeHit(ro, rd, drag.plane); if (p) j.target = clamp(drag.off + vdot(vsub(p, drag.hingeW), drag.axW), j.min, j.max); return; }
    const p = planeHit(ro, rd, { p: drag.hingeW, n: drag.axW }); if (!p) return;
    const r = vsub(p, drag.hingeW), ang = Math.atan2(vdot(r, drag.w), vdot(r, drag.u));
    j.target = clamp(drag.a0 + ang, j.min, j.max);
  }
});
function endDrag(cancel) {
  if (drag && drag.type === 'cloth') { drag.c.grab = -1; clothDrag = null; }
  if (drag && (drag.type === 'grab' || drag.type === 'furn') && (drag.moved || 0) < 6 && !cancel && interact(drag.o, drag.hit)) { if (drag.type === 'grab') grabEnd(); drag = null; canvas.classList.remove('drag'); return; }
  if (drag && drag.type === 'grab') { const X = drag.o; grabEnd(); dropInto(X); }
  if (drag && drag.type === 'joint') { const j = drag.o.joint; j.target = null;
    if ((drag.moved || 0) < 6) { const dir = Math.abs(j.a - j.min) < Math.abs(j.a - j.max) ? 1 : -1; j.v = dir * (j.type === 'slide' ? 1.8 : drag.o.name === 'chestlid' ? 5.5 : 3.2); } }
  if (drag && drag.type === 'furn') { drag.o.body.velocity.set(0, drag.o.body.velocity.y, 0); }
  if (drag && drag.type === 'look' && !cancel && drag.moved < 6) {
    if (mode === 'move') select(null); else { if (grab && grab.carry) { if (!useCarried(drag.sx, drag.sy)) dropCarry(); } else if (!tapThing(drag.sx, drag.sy) && !tapDoor(drag.sx, drag.sy)) tryCarry(drag.sx, drag.sy); }
  }
  drag = null; canvas.classList.remove('drag');
}
canvas.addEventListener('pointerup', e => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (pointers.size === 0) endDrag(); });
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); pinch = null; endDrag(true); });
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (mode === 'move' && selected && selected.kind === 'floor') { rotateSel(e.deltaY > 0 ? -1 : 1, 7.5); return; }
  setFov(clamp(S.fov + e.deltaY * 0.03, 10, 100));
}, { passive: false });
// carrying in Walk mode
function tryCarry(sx, sy) {
  const h = pickAt(sx, sy, false); if (!h || !h.o || !h.o.small || h.o.body.type !== Body.DYNAMIC || (h.o.hang && h.o.kind === 'wall') || h.t > 3.2) return;
  if (h.o.hang) detachHang(h.o.hang);
  grabStart(h.o, h.hit, true); holdBegin(); $('bThrow').hidden = !isTouch; toast(isTouch ? 'Carrying ' + h.o.label.toLowerCase() + ' · tap to drop' : 'Carrying ' + h.o.label.toLowerCase() + ' · click to drop · T to throw');
}
function tapDoor(sx, sy) { // in Walk, a tap opens or closes doors, lids and drawers
  const h = pickAt(sx, sy, false); if (h && h.o && h.o.name === 'wellcrank' && h.t < 4) { toggleWell(); return true; }
  if (!h || !h.o || h.o.kind !== 'part' || h.t > 3.5) return false;
  const j = h.o.joint; if (j.type === 'flip') { j.target = j.a < 0.1 ? PI : 0; return true; }
  if (j.shutter) { j.target = Math.abs(j.a) < 0.5 ? j.start : 0; return true; }
  const shut = Math.abs(j.a) < 0.15; j.target = null;
  if (j.door && shut) { // swing away from whoever pushes it
    const th = j.a + j.yaw, W = j.W || 0.9, mid = [j.p[0] - Math.cos(th) * W / 2, j.p[2] + Math.sin(th) * W / 2], who = camMode === 'walk' ? PL.p : cam.pos;
    const s = Math.sin(th) * (mid[0] - who[0]) + Math.cos(th) * (mid[1] - who[2]); j.v = (s >= 0 ? 1 : -1) * 3.4; return true; }
  j.v = (shut ? (j.max > 0 ? 1 : -1) : (j.a > 0 ? -1 : 1)) * (j.type === 'slide' ? 1.8 : 3.4); return true;
}
function useCarried(sx, sy) { // tap something while carrying: use one on the other
  const X = grab.o; if (isBook(X) && X.book && X.book.open) { turnPage(X); return true; }
  const h = pickAt(sx, sy, false, X); if (!h || !h.o || h.t > 3.6) return false; return !!useOn(X, h.o);
}
function tapThing(sx, sy) { // curtains, lamps, the tap, the stove, an open book
  const h = pickAt(sx, sy, true); if (!h || h.t > 3.6) return false;
  if (h.cloth && curtains.includes(h.c)) { CURT.closed = !CURT.closed; return true; }
  return h.o ? interact(h.o, h.hit) : false;
}
function dropInto(X) { // Move things: let go of one thing into or onto another
  const p = X.body.position; let best = null, bd = 1e9;
  for (const Y of [KW.stove, KW.fire, ...CONTS, ...objs.filter(o => SOURCES.has(o.name))]) { if (Y === X || Y.hidden) continue;
    const top = Y === KW.stove ? worldPt(Y, [0, 0.8, 0]) : Y === KW.fire ? worldPt(Y, [0, 0.4, 0.4]) : Y.d.cont ? contTop(Y) : worldPt(Y, [0, Y.max[1], 0]);
    const d = Math.hypot(p.x - top[0], (p.y - top[1]) * 0.6, p.z - top[2]), lim = Y === KW.stove || Y === KW.fire ? 0.6 : 0.28; if (d < lim && d < bd) { bd = d; best = Y; } }
  if (best && !(X.d.cont && X.d.cont.cook && best === KW.stove)) useOn(X, best);
}
function dropCarry() { if (grab && grab.carry) placeGently(); else grabEnd(); $('bThrow').hidden = true; }
function throwCarry() { const f = camFwd(), k = clamp(Math.sqrt(1.5 / grab.o.body.mass), 0.25, 1.2); grabEnd(vadd(vsc(f, 6.0 * k), [0, 1.0 * k, 0])); $('bThrow').hidden = true; }
const joyEl = $('joy'), knobEl = $('knob');
joyEl.addEventListener('pointerdown', e => { joyEl.setPointerCapture(e.pointerId); joy.id = e.pointerId; joyMove(e); });
joyEl.addEventListener('pointermove', e => { if (joy.id === e.pointerId) joyMove(e); });
const joyEnd = e => { if (joy.id === e.pointerId) { joy.id = null; joy.x = joy.y = 0; knobEl.style.transform = ''; } };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
function joyMove(e) { const r = joyEl.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; knobEl.style.transform = `translate(${x * 36}px,${y * 36}px)`; }
for (const [id, v] of [['bUp', 1], ['bDn', -1]]) { const b = $(id); b.addEventListener('pointerdown', () => upDown.v = v); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => upDown.v = 0); }

let rotTarget = null;
function rotateSel(dir, deg = 15) {
  if (!selected || selected.kind !== 'floor') return; if (!drag) pushUndo();
  const cur = rotTarget && rotTarget.o === selected ? rotTarget.yaw : qyaw(selected.body.quaternion);
  rotTarget = { o: selected, yaw: cur + dir * deg * DEG };
}
function select(o) { selected = o; $('sel').hidden = !o; if (o) $('selName').textContent = o.label; const r = o && o.kind === 'floor'; $('rotL').hidden = !r; $('rotR').hidden = !r; }
function setCamMode(m) {
  if (m === camMode) return; camMode = m; $('bRun').hidden = false;
  if (m === 'walk') walkTo(cam.pos);
  $('mWalk').classList.toggle('on', m === 'walk'); $('mFly').classList.toggle('on', m === 'fly'); hint();
}
function goPlace(key) {
  const s = SHOTS[key]; if (!s) return; const v = s.v(); setCamMode('fly'); S.roof = !s.plan; S.cut = s.cut || 'all'; syncRoof(); $('cut').value = S.cut;
  flyTo(v, 1.4, 'smooth', () => { if (s.walk) setCamMode('walk'); });
  setFov(v.fov / DEG, true); $('shots').hidden = true; $('bShots').classList.remove('on');
}
function syncRoof() { $('roof').checked = S.roof; }
function setMode(m) { mode = m; $('mMove').classList.toggle('on', m === 'move'); if (m === 'walk') { select(null); hover = null; canvas.classList.remove('over'); } else if (grab && grab.carry) dropCarry(); hint(); }
function hint() {
  $('hint').textContent = mode === 'move'
    ? (isTouch ? 'Drag anything: furniture, pots, books, the blanket, curtains, doors. Flick to throw.' : 'Drag anything · flick to throw · drag doors, drawers and lids · wheel or R/F rotates · Ctrl+Z undoes')
    : camMode === 'walk' ? (isTouch ? 'Stick walks · drag to look · tap doors to open · tap small things to carry' : 'WASD walk · Space jumps · drag to look · click doors to open, small things to carry · V flies')
    : (isTouch ? 'Fly: stick moves · ▲▼ up and down · two fingers pan' : 'Fly: WASD move · E/Q up and down · right-drag pans · V walks');
}
let toastT = 0; function toast(msg, ms = 2200) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }
let paused = false;
function togglePause() { paused = !paused; $('bPause').textContent = paused ? 'Resume physics' : 'Pause physics'; $('bPause').classList.toggle('on', paused); toast(paused ? 'Physics paused' : 'Physics running'); }

// ---- UI wiring ----
const RANGES = { time: v => { const h = Math.floor(v), m = Math.round((v - h) * 60); return `${h}:${String(m % 60).padStart(2, '0')}`; }, az: v => v + '°', el: v => v + '°', mm: v => v + ' mm', look: v => '×' + (+v).toFixed(1), focus: v => v < 10 ? (+v).toFixed(1) + ' m' : Math.round(v) + ' m', kDur: v => v + 's', dur: v => v + 's', brush: v => ['off', 'fine', 'soft', 'bold'][v], slowmo: v => Math.abs(v - 1) < 0.005 ? 'real' : '×' + (+v).toFixed(2) };
const NUMS = ['time', 'az', 'el', 'sunPow', 'rays', 'warm', 'lampPow', 'wind', 'leaves', 'mm', 'look', 'focus', 'kDur', 'brush', 'stroke', 'grain', 'sat', 'expo', 'bloom', 'dur', 'slowmo', 'ink', 'bands', 'paint'];
const SELS = ['weather', 'season', 'kEase', 'aspect', 'res', 'fps', 'quality', 'walkSp', 'flyX', 'grade', 'fstop', 'shake', 'follow', 'bars', 'focusMode', 'renderWhat'];
function syncUI(only) {
  for (const k of NUMS) { if (only && k !== only) continue; const el = $(k); if (!el) continue; el.value = S[k]; const o = $('o_' + k); if (o) o.textContent = RANGES[k] ? RANGES[k](+S[k]) : (+S[k]).toFixed(2); }
  if (!only) for (const k of SELS) $(k).value = S[k];
  if (!only) $('bSound').textContent = S.sound ? 'Sound on' : 'Sound off';
}
let saveT = 0; const saveSettings = () => { clearTimeout(saveT); saveT = setTimeout(() => store.set('settings7', S), 400); };
for (const k of NUMS) { const el = $(k); if (el) el.addEventListener('input', e => {
  S[k] = +e.target.value;
  if (k === 'time') { const s = sunFromTime(S.time); S.az = Math.round(s.az); S.el = Math.round(s.el); syncUI('az'); syncUI('el'); }
  if (k === 'mm') { S.fov = 2 * Math.atan(12 / S.mm) / DEG; cam.fov = S.fov * DEG; }
  if (k === 'focus') S.focusMode = 'manual', $('focusMode').value = 'manual';
  syncUI(k); saveSettings(); }); }
for (const k of SELS) $(k).addEventListener('change', e => { S[k] = e.target.value; if (k === 'aspect' || k === 'quality') resize(); if (k === 'walkSp') S.speed = +S.walkSp; if (k === 'flyX') S.flyX = +S.flyX; if (k === 'follow') cineFollowChanged(); saveSettings(); });
$('mWalk').onclick = () => setCamMode('walk'); $('mFly').onclick = () => setCamMode('fly'); $('mMove').onclick = () => setMode(mode === 'move' ? 'walk' : 'move');
$('roof').onchange = e => { S.roof = e.target.checked; saveSettings(); };
$('cut').onchange = e => { S.cut = e.target.value; if (S.cut !== 'all') { S.roof = false; syncRoof(); } };
const CAMS = { camX: [v => cam.pos[0] = v, () => cam.pos[0]], camY: [v => cam.pos[1] = v, () => cam.pos[1]], camZ: [v => cam.pos[2] = v, () => cam.pos[2]],
  camPan: [v => cam.yaw = v * DEG, () => { let y = cam.yaw / DEG % 360; if (y > 180) y -= 360; if (y < -180) y += 360; return y; }], camTilt: [v => cam.pitch = v * DEG, () => cam.pitch / DEG], camRoll: [v => cam.roll = v * DEG, () => cam.roll / DEG] };
for (const [id, [set]] of Object.entries(CAMS)) $(id).addEventListener('input', e => { cam.anim = null; const old = cam.pos.slice(); if (['camX', 'camY', 'camZ'].includes(id)) setCamMode('fly'); set(+e.target.value); if (['camX', 'camY', 'camZ'].includes(id)) cam.pos = flyMove(old, cam.pos); syncCamUI(true); });
$('ghost').onchange = e => { S.ghost = e.target.checked; saveSettings(); };
function syncCamUI(force) {
  if ($('panel').hidden && !force) return;
  for (const [id, [, get]] of Object.entries(CAMS)) { const el = $(id), v = get(); if (document.activeElement !== el) el.value = v.toFixed(2); $('o_' + id).textContent = id.startsWith('cam') && ['camX', 'camY', 'camZ'].includes(id) ? v.toFixed(1) + ' m' : Math.round(v) + '°'; }
}
$('bLevel').onclick = () => { cam.roll = 0; cam.pitch = 0; syncCamUI(true); };
const closeMenus = keep => { if (keep !== 'r') { $('resetMenu').hidden = true; $('bResetTop').classList.remove('on'); } };
$('bPanel').onclick = () => { const p = $('panel'); p.hidden = !p.hidden; $('bPanel').classList.toggle('on', !p.hidden); $('app').classList.toggle('panelOpen', !p.hidden); $('shots').hidden = true; $('bShots').classList.remove('on'); closeMenus(); };
$('bShots').onclick = () => { const s = $('shots'); s.hidden = !s.hidden; $('bShots').classList.toggle('on', !s.hidden); $('panel').hidden = true; $('bPanel').classList.remove('on'); $('app').classList.remove('panelOpen'); closeMenus(); };
{ let lastG = ''; Object.entries(SHOTS).forEach(([k, s], i) => {
  if (s.group && s.group !== lastG) { lastG = s.group; const h = document.createElement('div'); h.className = 'pgroup'; h.textContent = s.group; $('shots').appendChild(h); }
  const b = document.createElement('button'); b.type = 'button'; b.textContent = (i < 10 ? `${(i + 1) % 10} · ` : '') + s.label; b.onclick = () => goPlace(k); $('shots').appendChild(b); }); }
$('rotL').onclick = () => rotateSel(1); $('rotR').onclick = () => rotateSel(-1); $('selDone').onclick = () => select(null);
$('bUndo').onclick = () => toast(undo() ? 'Undone' : 'Nothing to undo');
$('bReset').onclick = () => { pushUndo(); toast(resetScope($('resetWhat').value, camMode === 'walk' ? [PL.p[0], PL.p[1] + 0.3, PL.p[2]] : [cam.pos[0], cam.pos[1] - 1.3, cam.pos[2]]) + ' · Undo brings yours back'); };
// the Reset button in the top bar: pick what, then confirm
const RESET_Q = { room: 'Put back everything in the room you are in?', sel: 'Put the selected thing back?', house: 'Put back everything in the house?', outside: 'Put back everything outside?', all: 'Put back everything, everywhere?' };
let resetPick = null;
$('bResetTop').onclick = () => { const m = $('resetMenu'); m.hidden = !m.hidden; $('resetAsk').hidden = true; $('bResetTop').classList.toggle('on', !m.hidden); $('shots').hidden = true; $('bShots').classList.remove('on'); $('panel').hidden = true; $('bPanel').classList.remove('on'); $('app').classList.remove('panelOpen'); };
$('resetMenu').addEventListener('click', e => { const r = e.target.dataset && e.target.dataset.r; if (!r) return; resetPick = r; $('resetQ').textContent = RESET_Q[r]; $('resetAsk').hidden = false; });
$('resetNo').onclick = () => { $('resetAsk').hidden = true; resetPick = null; };
$('resetYes').onclick = () => { if (!resetPick) return; pushUndo(); toast(resetScope(resetPick, camMode === 'walk' ? [PL.p[0], PL.p[1] + 0.3, PL.p[2]] : [cam.pos[0], cam.pos[1] - 1.3, cam.pos[2]]) + ' · Undo brings yours back', 2600);
  $('resetMenu').hidden = true; $('resetAsk').hidden = true; $('bResetTop').classList.remove('on'); resetPick = null; };
// touch: Run toggle, and the Controls sheet grows when you tap its grip
let touchRun = false; $('bRun').onclick = () => { touchRun = !touchRun; $('bRun').classList.toggle('on', touchRun); };
$('sheetGrip').onclick = () => $('panel').classList.toggle('tall');
$('selReset').onclick = () => { if (!selected) return; pushUndo(); toast(resetScope('sel')); };
$('bSettle').onclick = () => { for (const o of objs) if (o.body.type === Body.DYNAMIC) { o.body.velocity.set(0, 0, 0); o.body.angularVelocity.set(0, 0, 0); } settle(60); toast('Everything settled'); };
$('bPause').onclick = togglePause;
$('bSound').onclick = () => { audioStart(); setSound(!S.sound); syncUI(); saveSettings(); };
$('bThrow').onclick = () => { if (grab && grab.carry) throwCarry(); };
$('bSave').onclick = () => saveFile(new Blob([JSON.stringify({ layout: layoutData(), settings: S, camera: { pos: cam.pos, yaw: cam.yaw, pitch: cam.pitch, fov: cam.fov } })], { type: 'application/json' }), 'leos-room-layout.json');
$('bLoad').onclick = () => $('fLoad').click();
$('fLoad').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); pushUndo(); if (!applyLayout(d.layout || d)) throw 0; if (d.settings) { Object.assign(S, d.settings); syncUI(); resize(); } if (d.camera) setCam(d.camera); toast('Layout loaded'); } catch (err) { toast('That file is not a layout from this room'); } e.target.value = ''; };
let playing = false;

// ---- files ----
const inViewer = window.top !== window.self;
let downloadsNS = null;
try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { downloadsNS = d; }).catch(() => {}); } catch (e) { }
function saveFile(blob, name) {
  if (downloadsNS) { downloadsNS.save({ filename: name, data: blob }).then(() => toast('Saved ' + name)).catch(e => { const c = e && e.code; toast(c === 'declined' ? 'Not saved' : c === 'host_unavailable' ? 'This app cannot save files. Open the room in a browser to save.' : c === 'rate_limited' ? 'One moment, then try again' : 'Could not save the file here'); }); return; }
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  if (inViewer) toast("If nothing downloads here, open the room's HTML file in your browser to save files.", 4200);
}
let snapReq = false, recorder = null, recStart = 0;
$('bShot').onclick = () => { recRes = +S.res; resize(); snapReq = true; };
$('bRec').onclick = () => { if (recorder) { recorder.stop(); return; } startRec(); };
$('bRender').onclick = () => cineRender();
function startRec() {
  if (!canvas.captureStream || typeof MediaRecorder === 'undefined') { toast('This browser cannot record video. Try Chrome or Edge.'); return; }
  recRes = +S.res; resize();
  const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const type = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
  const stream = canvas.captureStream(+S.fps), chunks = [];
  recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: Math.round(canvas.width * canvas.height * +S.fps * 0.18) });
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = () => { const ext = type.includes('mp4') ? 'mp4' : 'webm'; saveFile(new Blob(chunks, { type: type || 'video/webm' }), `leos-room-${S.aspect.replace(':', 'x')}-${S.res}p.${ext}`);
    recorder = null; recRes = null; resize(); $('rec').hidden = true; $('bRec').textContent = 'Record live'; $('bRec').classList.remove('on'); };
  recorder.start(250); recStart = performance.now(); $('rec').hidden = false; $('bRec').textContent = 'Stop recording'; $('bRec').classList.add('on');
  if (CINE.keys.length > 1) cinePlay();
}

// ---- no passing through: speed cap, inside-wall guard, door blocking, drag clamping ----
function capSpeeds() { for (const o of DYN) { if (!o.inWorld) continue; const v = o.body.velocity, s2 = v.x * v.x + v.y * v.y + v.z * v.z; if (s2 > 64) v.scale(8 / Math.sqrt(s2), v); } }
const DYN = objs.filter(o => o.body.type === Body.DYNAMIC), PAGES = objs.filter(o => o.kind === 'part' && o.joint.type === 'flip');
// mats sleep when nothing moves; things sliding across drag the cloth with them
function matWake(c, k) {
  if (!c.sleep) return; const R = Math.hypot(c.mat.W, c.mat.L) / 2 + 0.3;
  if (grab && Math.hypot(grab.o.body.position.x - k[0], grab.o.body.position.z - k[2]) < R + 0.5) { c.sleep = false; return; }
  for (const o of DYN) { if (!o.inWorld || o.body.sleepState === 2) continue; const b = o.body.position; if (Math.abs(b.y - k[1]) < 1.2 && Math.hypot(b.x - k[0], b.z - k[2]) < R) { c.sleep = false; c.still = 0; return; } }
}
function matRest(c) { let m = 0; for (let i = 0; i < c.p.length; i++) m = Math.max(m, Math.abs(c.p[i] - c.q[i])); if (m < 2e-4 && c.grab < 0) { if (++c.still > 90) c.sleep = true; } else c.still = 0; }
function matDrag(c, dt) {
  const k = c.centroid(), R = Math.hypot(c.mat.W, c.mat.L) / 2 + 0.3;
  for (const o of DYN) { if (!o.inWorld || o.body.sleepState === 2) continue; const b = o.body, v = b.velocity; if (v.x * v.x + v.z * v.z < 0.04 || Math.hypot(b.position.x - k[0], b.position.z - k[2]) > R) continue;
    const base = b.position.y - (o.com[1] - o.min[1]); if (base - k[1] > 0.06) continue;
    const mk = Math.min(1, b.mass / 15) * 0.7;
    for (let i = 0; i < c.n; i++) { const j = i * 3; if (Math.abs(c.p[j + 1] - base) > 0.05) continue; const l = toLocal(o, [c.p[j], b.position.y, c.p[j + 2]]);
      if (l[0] < o.min[0] || l[0] > o.max[0] || l[2] < o.min[2] || l[2] > o.max[2]) continue; c.p[j] += v.x * dt * mk; c.p[j + 2] += v.z * dt * mk; } }
}
function calmBodies(dt) { // tiny endless jiggles go to sleep; nothing keeps flying about on its own
  for (const o of DYN) { const b = o.body; if (!o.inWorld || b.sleepState === 2 || (grab && grab.o === o)) { o.calmT = 0; continue; }
    const v2 = b.velocity.lengthSquared() + b.angularVelocity.lengthSquared() * 0.05;
    if (v2 < 0.06) { o.calmT = (o.calmT || 0) + dt; if (o.calmT > 2.5 && !o.hang) { b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.sleep(); o.calmT = 0; } } else o.calmT = 0; }
}
function insideStatic(p, m = 0.012) {
  for (const b of SB_AABB) if (p[0] > b[0] + m && p[0] < b[3] - m && p[1] > b[1] + m && p[1] < b[4] - m && p[2] > b[2] + m && p[2] < b[5] - m) return true;
  return false;
}
function guardBodies() {
  for (const o of DYN) {
    const b = o.body; if (!o.inWorld || b.sleepState === 2) continue;
    const p = [b.position.x, b.position.y, b.position.z];
    if (insideStatic(p)) { if (o.safe) { b.position.set(o.safe[0], o.safe[1], o.safe[2]); b.velocity.set(0, 0, 0); b.angularVelocity.scale(0.3, b.angularVelocity); } }
    else o.safe = p;
  }
}
const DOOR_PARTS = objs.filter(o => o.kind === 'part' && o.d.world);
function doorBlock() {
  for (const c of world.contacts) {
    const a = c.bi.obj, b = c.bj.obj; if (!a || !b) continue;
    const door = DOOR_PARTS.includes(a) ? a : DOOR_PARTS.includes(b) ? b : null; if (!door) continue;
    const other = door === a ? b : a; if (!other.furn && !(other.body.mass > 8)) continue;
    const j = door.joint; if (j.prev === undefined) continue;
    j.a = j.prev; j.v = -j.v * 0.15; j.target = null; syncPart(door, 0);
  }
}
function segHitStatic(a, b, pad) { // first t in [0,1] where segment a→b enters a static box (inflated by pad)
  let best = 1; const d = vsub(b, a);
  for (const bx of SB_AABB) {
    if (Math.max(a[0], b[0]) < bx[0] - pad || Math.min(a[0], b[0]) > bx[3] + pad || Math.max(a[1], b[1]) < bx[1] - pad || Math.min(a[1], b[1]) > bx[4] + pad || Math.max(a[2], b[2]) < bx[2] - pad || Math.min(a[2], b[2]) > bx[5] + pad) continue;
    let t0 = 0, t1 = 1, ok = true;
    for (let k = 0; k < 3 && ok; k++) {
      const lo = bx[k] - pad, hi = bx[k + 3] - 0 + pad;
      if (Math.abs(d[k]) < 1e-9) { if (a[k] < lo || a[k] > hi) ok = false; continue; }
      let ta = (lo - a[k]) / d[k], tb = (hi - a[k]) / d[k]; if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) ok = false;
    }
    if (ok && t0 > 0 && t0 < best) best = t0;
  }
  return best;
}
function setHand(target) { // the grab hand never goes through walls, floors or the roof
  if (!grab) { hand.position.set(target[0], target[1], target[2]); return; }
  const b = grab.o.body, from = [b.position.x, b.position.y, b.position.z], o = grab.o;
  const rad = Math.min(0.12, 0.35 * Math.min(o.max[0] - o.min[0], o.max[1] - o.min[1], o.max[2] - o.min[2]));
  const t = segHitStatic(from, target, rad); let p = t < 1 ? vadd(from, vsc(vsub(target, from), Math.max(0, t - 0.02))) : target;
  if (underRoof(p[0], p[2]) && p[1] > FL[1] && p[1] > roofH(p[0], p[2]) - 0.15) p[1] = roofH(p[0], p[2]) - 0.15;
  hand.position.set(p[0], p[1], p[2]);
}

// ---- per-frame update ----
let frameN = 0, last = performance.now(), tSim = 0, acc = 0, layoutDirty = false, layoutT = 0, gustT = 0, gust = 0;
const bedPrev = { v: null }, dogPrev = { v: null };
function update(dt, time) {
  adPre();
  holdUpdate(dt); boardTick(dt); gardenTick(dt); canPour(dt); tinkFollow(dt); powerTick(dt); bikeTick(dt); kolamTick(dt); clayTick(dt); musicTick(); outdoorTick(dt); storyTick(dt); banyanTick(); choreTick();
  if (cineUpdate(dt)) { /* a camera path or follow shot drives the camera */ }
  else if (cam.anim) { const A = cam.anim; A.t += dt / A.dur; const t = Math.min(1, A.t); setCam(lerpCam(A.a, A.b, (ease[A.e] || ease.smooth)(t))); if (t >= 1) { cam.anim = null; playing = false; if (A.onEnd) A.onEnd(); } }
  const sp = 2.4 * (S.flyX || 1) * (keys.has('shift') || touchRun ? 2.5 : 1) * dt;
  if (lookT && !CINE.driving && !CINE.aiming) { const k = 1 - Math.exp(-dt * 16); cam.yaw += (lookT.yaw - cam.yaw) * k; cam.pitch += (lookT.pitch - cam.pitch) * k; if (!drag && Math.abs(lookT.yaw - cam.yaw) + Math.abs(lookT.pitch - cam.pitch) < 1e-4) lookT = null; }
  let fx = 0, fz = 0, fy = 0;
  if (keys.has('w') || keys.has('arrowup')) fz += 1; if (keys.has('s') || keys.has('arrowdown')) fz -= 1;
  if (keys.has('d') || keys.has('arrowright')) fx += 1; if (keys.has('a') || keys.has('arrowleft')) fx -= 1;
  if (keys.has('e') || keys.has(' ')) fy += 1; if (keys.has('q') || keys.has('c')) fy -= 1;
  fx += joy.x; fz -= joy.y; fy += upDown.v;
  if ((fx || fz || fy) && !playing) cam.anim = null;
  if (!cam.anim && !CINE.driving) {
    PL.slow = grab && grab.carry ? 1 / (1 + grab.o.body.mass / 12) : 1;
    if (TRAVEL.fn && camMode === 'walk') TRAVEL.fn(dt, clamp(fx, -1, 1), clamp(fz, -1, 1), keys.has(' ') || upDown.v > 0);
    else if (RIDE.o && camMode === 'walk') rideUpdate(dt, clamp(fz, -1, 1), keys.has(' ') || upDown.v > 0);
    else if (camMode === 'walk') walkUpdate(dt, clamp(fx, -1, 1), clamp(fz, -1, 1), keys.has(' ') || upDown.v > 0, keys.has('shift') || touchRun, keys.has('c') || keys.has('control') || upDown.v < 0);
    else if (fx || fz || fy) { const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
      const to = [cam.pos[0] + (sy * fz + cy * fx) * sp, clamp(cam.pos[1] + fy * sp * 0.8, S.ghost ? -4 : -0.38, 80), cam.pos[2] + (-cy * fz + sy * fx) * sp];
      cam.pos = flyMove(cam.pos, to); }
  }
  // each add-on runs guarded: one glitch can never freeze the whole game
  SAFE(emoteTick, dt); SAFE(tpUpdate, dt); SAFE(adPost, dt); SAFE(ambTick, dt); SAFE(physTick, dt); if (camMode === 'walk' || TEO.inited) SAFE(teoTick, dt, teoHeal); SAFE(crTick, dt); SAFE(dayTick, dt); SAFE(filmUiTick); SAFE(touchTick, dt); SAFE(tierTick, dt);
  // wind gusts (stronger in storms) through the open window
  const wx = WX[S.weather] || WX.clear, stormy = S.weather === 'storm' ? 1 : S.weather === 'rain' ? 0.5 : 0;
  gustT -= dt; if (gustT < 0) { gust = Math.random() * (0.4 + stormy); gustT = 1 + Math.random() * (4 - stormy * 2); }
  const windNow = S.wind * (0.6 + 0.4 * Math.sin(time * 0.7)) + gust * (S.wind * 0.8 + stormy * 0.6); gust *= Math.exp(-dt * 0.8); WIND.now = windNow;
  flutter = clamp(windNow * 1.2, 0, 1.6);
  if (windNow > 0.3 && Math.random() < dt * (windNow - 0.25) * 0.8) for (const o of PAGES) if (o.joint.target === null && Math.hypot(o.body.position.x - cam.pos[0], o.body.position.z - cam.pos[2]) < 8) o.joint.target = o.joint.a < 0.1 ? PI : 0;
  for (const c of curtains) { c.wind = [0.15 * Math.sin(time * 0.31), 0.05, 1]; c.windK = windNow * 9; }
  for (const c of washing) { c.wind = [0.4 * Math.sin(time * 0.23), 0.08, 1]; c.windK = (windNow + 0.08) * 14; }
  if (Math.abs(WELL_ROPE.len - WELL_ROPE.target) > 1e-3) { WELL_ROPE.len += clamp(WELL_ROPE.target - WELL_ROPE.len, -dt * 0.9, dt * 0.9); setWellRope(); sndCreak(0.8); }
  blanket.windK = 0; throwCloth.wind = [0, 0, 1]; throwCloth.windK = windNow * 1.2;
  const ts = paused ? 0 : S.slowmo;
  if (ts > 0) {
    // player pushes small things
    if (camMode === 'walk') player.position.set(PL.p[0], PL.p[1] + 0.25, PL.p[2]); else player.position.set(0, -50, 0);
    // furniture follows the drag, then brakes
    for (const o of objs) {
      if (!o.furn) continue; const b = o.body;
      if (drag && drag.type === 'furn' && drag.o === o && drag.target) { const org = originOf(o); b.wakeUp();
        const vmax = b.mass >= 250 ? 0.03 : clamp(75 / b.mass, 0.2, 3);
        b.velocity.x = clamp((drag.target[0] - org[0]) * 10, -vmax, vmax); b.velocity.z = clamp((drag.target[1] - org[2]) * 10, -vmax, vmax); }
      else if (b.type === Body.DYNAMIC) { b.velocity.x *= 0.82; b.velocity.z *= 0.82; }
      if (rotTarget && rotTarget.o === o) { let d = rotTarget.yaw - qyaw(b.quaternion); while (d > PI) d -= TAU; while (d < -PI) d += TAU; b.wakeUp(); b.angularVelocity.set(0, clamp(d * 8, -3, 3), 0); if (Math.abs(d) < 0.004) { b.angularVelocity.set(0, 0, 0); rotTarget = null; } }
      else b.angularVelocity.y *= 0.8;
    }
    if (rotTarget && !rotTarget.o.furn) { const b = rotTarget.o.body; let d = rotTarget.yaw - qyaw(b.quaternion); while (d > PI) d -= TAU; while (d < -PI) d += TAU; b.wakeUp(); b.angularVelocity.set(0, clamp(d * 8, -4, 4), 0); if (Math.abs(d) < 0.01) rotTarget = null; }
    // wind on the mobile and the hanging things
    const mob = byName.mobile.body; mob.wakeUp(); mob.torque.y += windNow * 0.004 * Math.sin(time * 0.9); mob.applyForce(new Vec3(0, 0, windNow * 0.15 * (0.6 + Math.sin(time * 1.7) * 0.4)), mob.position);
    for (const h of hangs) if (!h.h.anchor) { h.o.body.applyForce(new Vec3(0, 0, 0), h.o.body.position); }
    // carry hand follows the camera
    // pull a hanging thing hard enough and it comes off its hook
    if (grab && grab.o.hang && grab.o.kind !== 'wall' && !grab.o.hang.detached) { const a = grab.o.hang.anchors[0].position; if (Math.hypot(hand.position.x - a.x, hand.position.y - a.y, hand.position.z - a.z) > (grab.o.hang.h.len || 0) + 0.45) { detachHang(grab.o.hang); sndHit(0.6, 'wood', grab.o.name); } }
    if (grab && grab.carry) { const hp = holdTarget(); if (!HOLD.drawing) clampInRoom(hp); setHand(hp); }
    else if (drag && drag.type === 'grab' && drag.want) setHand(drag.want);
    if ((frameN % 20) === 0) updateActive(camMode === 'walk' ? PL.p : cam.pos);
    bedPrev.v = prevT(bed); dogPrev.v = prevT(dogbed);
    for (const c of cloths) { const k = c.centroid(); if (c.mat) { matWake(c, k); c.active = c.grab >= 0 || (!c.sleep && Math.hypot(k[0] - cam.pos[0], k[1] - cam.pos[1], k[2] - cam.pos[2]) < 9); continue; }
      c.active = c.grab >= 0 || Math.hypot(k[0] - cam.pos[0], k[1] - cam.pos[1], k[2] - cam.pos[2]) < 14 || (grab && Math.hypot(k[0] - grab.o.body.position.x, k[2] - grab.o.body.position.z) < 2); }
    acc += Math.min(dt, 0.05) * ts; let n = 0;
    const iters = QUAL[S.quality].iters;
    while (acc >= 1 / 60 && n < Math.ceil(3 * Math.max(1, ts))) {
      stepJoints(1 / 60); const sub = SUBSTEPS[S.pAcc] || 2; for (let k = 0; k < sub; k++) { holdServo(); for (const f of PRESTEP) f(1 / (60 * sub)); waterForces(); world.step(1 / (60 * sub)); capSpeeds(); } guardBodies(); doorBlock();
      for (const c of cloths) { if (!c.active) continue; if (c.mat) matDrag(c, 1 / 60); useCols(c, n === 0); c.step(1 / 60, clothCollide, c === rug || c.mat ? Math.max(4, iters - 1) : iters, time); if (c.mat) matRest(c); }
      acc -= 1 / 60; n++;
    }
    if (n) { carryCloth(blanket, bed, bedPrev.v, [1.5, -0.5, 1.1]); carryCloth(throwCloth, dogbed, dogPrev.v, [0.8, -0.3, 0.75]); }
    stepDust(dt * ts); calmBodies(dt * ts); stepKitchen(dt * ts); stepLife(dt * ts);
  }
  // squish decay & model matrices
  for (const o of objs) {
    o.squash *= Math.exp(-dt * 6);
    if (o.squashK && grab && grab.o === o) o.squash = Math.max(o.squash, o.squashK * 0.5);
    const s = o.squash, b = o.body; m4trs(o.model, [b.position.x, b.position.y, b.position.z], b.quaternion, [1 + s * 0.5, 1 - s, 1 + s * 0.5], o.com);
  }
  for (const c of cloths) c.upload();
  if ((drag && drag.type !== 'look') || (grab && grab.carry)) layoutDirty = true;
  if (layoutDirty && !drag && performance.now() - layoutT > 2500) { layoutT = performance.now(); layoutDirty = false; store.set('layout4', layoutData()); }
  // things that fell out of the world go home
  if ((frameN++ & 63) === 0) for (const o of objs) if (o.body.type === Body.DYNAMIC && !o.hidden && o.body.position.y < TH(o.body.position.x, o.body.position.z) - 4) placeBody(o, o.home.pos, o.home.q);
  if ((frameN & 7) === 3) syncBookBtn();
  if ((frameN & 7) === 0) { $('where').textContent = whereAmI(camMode === 'walk' ? [PL.p[0], PL.p[1] + 0.3, PL.p[2]] : [cam.pos[0], cam.pos[1] - 1.3, cam.pos[2]]); syncCamUI(); }
  computeLight(time);
  sndUpdate(dt, L.rain, windNow, L.night); sndPlaces(dt); if ((frameN & 7) === 5) drawMap();
  if (recorder) { const s = (performance.now() - recStart) / 1000; $('recT').textContent = s.toFixed(1); if (s >= S.dur) recorder.stop(); }
}
const SAFE_ERR = {}; function SAFE(f, a, heal) { try { f(a); } catch (e) { const k = f.name || 'hook'; SAFE_ERR[k] = (SAFE_ERR[k] || 0) + 1; if (SAFE_ERR[k] <= 3) console.error('[' + k + ']', e); if (heal) try { heal(); } catch (e2) { } } }
function teoHeal() { if (TEO.carry) try { teoDrop(); } catch (e) { TEO.carry = null; } TEO.st = 'follow'; TEO.t = 0; TEO.target = null; }
function frame(now) {
  requestAnimationFrame(frame); // queue the next frame first, so an error can never stop the loop
  if (CINE.busy) { last = now; return; }
  if (S.cap30 && !CINE.busy && now - last < 30) return;
  const dt = Math.min(0.1, (now - last) / 1000); last = now; tSim += dt;
  const u0 = performance.now(); update(dt, tSim); const u1 = performance.now(); resize(); gpuPoll(); const gb = gpuBegin(); render(tSim); gpuEnd(gb); paintCapture(); filmCapture(); const u2 = performance.now(); PERF.upd = (PERF.upd || 0) * 0.9 + (u1 - u0) * 0.1; PERF.ren = (PERF.ren || 0) * 0.9 + (u2 - u1) * 0.1; perfFrame(Math.min(250, now - (frame.prev || now))); frame.prev = now;
  if (snapReq) { snapReq = false; canvas.toBlob(b => saveFile(b, `leos-room-${S.aspect.replace(':', 'x')}-${S.res}p.png`), 'image/png'); recRes = null; resize(); }
}

// ---- start ----
syncUI(); setMode('walk'); select(null); cam.fov = S.fov * DEG;
updateActive(PL.p); for (let i = 0; i < 4; i++) { settle(8); await __Y(-1, 'Letting things settle…'); } layCloths(); updateActive(PL.p);
const savedLayout = store.get('layout4'); if (savedLayout) applyLayout(savedLayout);
setCam(SHOTS.leo.v()); setFov(cam.fov / DEG); S.speed = +S.walkSp || 1.5; camMode = 'fly'; setCamMode('walk'); if (S.roof === undefined) S.roof = true; syncRoof(); $('ghost').checked = !!S.ghost;
computeLight(0); resize();

if (isTouch) $('keys').textContent = 'Left stick walks · drag to look · tap a small thing to carry it · Move things lets you drag and throw anything.';
$('enter').onclick = () => { $('load').classList.add('gone'); started = true; audioStart(); };
window.__room = { toggleWell, WELL_ROPE, qrot, insideStatic, flyMove, setHand, SB_AABB, walkUpdate, walkTo, S, cam, PL, setCamMode, goPlace, whereAmI, objs, cloths, blanket, flyTo, SHOTS, setCam, computeLight, select, setMode, byName, undo, world, hangs, grabStart, grabEnd, hand,
  start() { started = true; },
  pickAt: (x, y) => { const r = canvas.getBoundingClientRect(); const h = pickAt((x - r.left) / r.width, (y - r.top) / r.height); return h ? (h.cloth ? 'cloth ' + h.t.toFixed(2) : h.o.name + ' ' + h.t.toFixed(2)) : null; },
  project(p) { const m = VIEW.vp, x = p[0], y = p[1], z = p[2], w = m[3] * x + m[7] * y + m[11] * z + m[15]; const r = canvas.getBoundingClientRect();
    return [r.left + ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * r.width, r.top + (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5) * r.height]; } };
__READY.push(() => requestAnimationFrame(frame));
