// ---------- vegetation: ground maps (built once) and the instanced draw ----------
const progVeg = program(VS_VEG, FS_MAIN);
const progTop = program(VS_MAIN, FS_TOP);
const VEG = { on: true };
// what the grass, rice, ferns and trunks may stand on
(function buildVegMaps() {
  const F = FIELD; if (!F) { VEG.on = false; return; }
  VEG.field = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, VEG.field);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, F.nx, F.nz, 0, gl.RGBA, gl.FLOAT, F.data);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  VEG.FR = [F.x0, F.z0, F.st, 0]; VEG.FN = [F.nx, F.nz];
  // a top-down picture of the ground: grass (r), forest floor (g), rice (b)
  const st = LITE ? 0.5 : 0.33, mx = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  let w = Math.ceil((F.x1 - F.x0) / st), h = Math.ceil((F.z1 - F.z0) / st); const sc = Math.min(1, mx / Math.max(w, h)); w = Math.floor(w * sc); h = Math.floor(h * sc);
  VEG.occ = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
  const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, VEG.occ, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  const x0 = F.x0, x1 = F.x1, z0 = F.z0, z1 = F.z1, ym = -100, yr = 600, vp = new Float32Array(16);
  vp[0] = 2 / (x1 - x0); vp[12] = -(x1 + x0) / (x1 - x0); vp[9] = 2 / (z1 - z0); vp[13] = -(z1 + z0) / (z1 - z0); vp[6] = -1 / yr; vp[14] = ym / yr; vp[15] = 1;
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE);
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, VEG.field); gl.activeTexture(gl.TEXTURE0);
  const id = m4(); m4model(id, 0, 0, 0, 0);
  const p = progTop.use().m('uVP', vp).m('uLVP', id).m('uModel', id).f('uFlut', 0).f('uTime', 0).f('uWind', 0).i('uField', 4).f('uFR', ...VEG.FR).f('uFN', ...VEG.FN);
  for (const mesh of [meshTerr, meshGrounds, meshRoom, meshPond]) { p.m('uModel', id); gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0); }
  gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(rb);
  VEG.OR = [x0, z0, x1 - x0, z1 - z0];
  { const n = REEDS.length / 4; VEG.reedN = n; if (n) { VEG.reed = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, VEG.reed); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(REEDS));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); } }
  // tree crowns that get real leaves: a 2-row float texture (centre + radius, colour + squash)
  const n = CROWNS.length / 8; VEG.crownN = n;
  if (n) { const d = new Float32Array(n * 8); for (let i = 0; i < n; i++) { d.set(CROWNS.slice(i * 8, i * 8 + 4), i * 4); d.set(CROWNS.slice(i * 8 + 4, i * 8 + 8), (n + i) * 4); }
    VEG.crown = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, VEG.crown); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n, 2, 0, gl.RGBA, gl.FLOAT, d);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
})();
// per quality: grass radius and cell, fern radius, trunk radius
const VEG_Q = { low: { gR: 14, gC: 0.5, fR: 16, fC: 1.4, tR: 60, lpc: 0, lR: 10 }, med: { gR: 24, gC: 0.42, fR: 26, fC: 1.2, tR: 80, lpc: 45, lR: 16 }, high: { gR: 32, gC: 0.36, fR: 34, fC: 1.05, tR: 110, lpc: 80, lR: 24 } };
function drawVeg(setMainU) {
  if (!VEG.on || S.veg === false) return;
  const q = VEG_Q[S.quality] || VEG_Q.med, walk = camMode === 'walk' && typeof PL !== 'undefined';
  const pl = walk ? [PL.p[0], PL.p[1], PL.p[2]] : [1e5, -1e5, 1e5];
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, VEG.occ); gl.activeTexture(gl.TEXTURE0);
  const p = setMainU(progVeg.use()).i('uCrown', 7).i('uReed', 8).i('uOcc', 5).f('uOR', ...VEG.OR).v3('uPl', pl);
  gl.bindVertexArray(emptyVAO);
  // the grid of cells is pushed out in front of the camera, so nothing is spent on plants behind you
  const fw = camFwd(), fl = Math.hypot(fw[0], fw[2]) || 1, fx = fw[0] / fl * Math.min(1, fl * 1.5), fz = fw[2] / fl * Math.min(1, fl * 1.5);
  const pass = (kind, cell, R, verts) => { const half = R * (0.8 + 0.2 * (1 - Math.min(1, fl * 1.5))), n = Math.ceil(2 * half / cell) + 1;
    p.f('uGC', cam.pos[0] + fx * R * 0.45, cam.pos[2] + fz * R * 0.45).f('uKind', kind).f('uCell', cell).f('uN', n).f('uR', R); gl.drawArraysInstanced(gl.TRIANGLES, 0, verts, n * n); };
  pass(0, q.gC, q.gR, 36);
  pass(1, q.fC, q.fR, 108);
  pass(2, 4.5, q.tR, 72);
  pass(4, 0.75, q.lR, 24);
  if (VEG.reedN && q.lR) { gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, VEG.reed); gl.activeTexture(gl.TEXTURE0); const ro = WORLDCFG.pond ? 0 : 150; p.i('uReed', 8).f('uKind', 5).f('uR', q.lR * 2.5).f('uReedOff', ro); gl.drawArraysInstanced(gl.TRIANGLES, 0, 54, VEG.reedN - ro); }
  if (VEG.crownN && q.lpc) { p.i('uCrown', 7).f('uLPC', q.lpc); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, VEG.crown); gl.activeTexture(gl.TEXTURE0);
    p.f('uKind', 3).f('uR', S.quality === 'high' ? 55 : 40); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, VEG.crownN * q.lpc); }
}
window.__FIELD = FIELD;
// ---- pollen and seed fluff drifting in the sunlight outdoors; they catch the light and twinkle ----
const POL_N = LITE ? 160 : 360, pol = new Float32Array(POL_N * 4), polSeed = new Float32Array(POL_N * 3), POL_B = 14;
for (let i = 0; i < POL_N; i++) { polSeed[i * 3] = Math.random() * POL_B; polSeed[i * 3 + 1] = Math.random() * 5; polSeed[i * 3 + 2] = Math.random() * POL_B; }
const polVAO = gl.createVertexArray(), polVB = gl.createBuffer();
gl.bindVertexArray(polVAO); gl.bindBuffer(gl.ARRAY_BUFFER, polVB); gl.bufferData(gl.ARRAY_BUFFER, pol, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
function drawPollen(W, H, time) {
  const out = Math.max(Math.abs(cam.pos[0]), Math.abs(cam.pos[2])) > 9.5; if (!out || L.day < 0.2 || L.rain > 0.3) return;
  const wx = time * (0.15 + S.wind * 0.8), gy = TH(cam.pos[0], cam.pos[2]);
  for (let i = 0; i < POL_N; i++) { const sx = polSeed[i * 3], sy = polSeed[i * 3 + 1], sz = polSeed[i * 3 + 2];
    const wrap = (v, c) => c - POL_B / 2 + ((((v - c + POL_B / 2) % POL_B) + POL_B) % POL_B);
    const x = wrap(sx + wx + Math.sin(time * 0.4 + i) * 0.6, cam.pos[0]), z = wrap(sz + wx * 0.4 + Math.cos(time * 0.33 + i * 1.7) * 0.6, cam.pos[2]);
    pol[i * 4] = x; pol[i * 4 + 1] = gy + 0.3 + sy * 0.9 + Math.sin(time * 0.7 + i * 2.1) * 0.25; pol[i * 4 + 2] = z;
    pol[i * 4 + 3] = 0.35 + 0.65 * Math.max(0, Math.sin(time * (1.5 + (i % 7) * 0.4) + i)); }
  gl.bindBuffer(gl.ARRAY_BUFFER, polVB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pol);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
  progPt.use().m('uVP', VIEW.vp).f('uRes', W * 0.1, H * 0.1).f('uLogK', LOGK).v3('uCol', sc3(vadd(L.sunC, [0.3, 0.3, 0.2]), 0.9 * L.day));
  gl.bindVertexArray(polVAO); gl.drawArrays(gl.POINTS, 0, POL_N);
  gl.depthMask(true); gl.disable(gl.BLEND);
}

// ---- splash rings on the water (fish, dropped things): the water shader draws the last four ----
const SPLASH = new Float32Array(12).fill(-999); let splashI = 0;
function splash(x, z) { const i = (splashI++ % 4) * 3; SPLASH[i] = x; SPLASH[i + 1] = z; SPLASH[i + 2] = tSim; }
// ---- spray at the foot of the waterfall ----
const SPR_N = LITE ? 90 : 220, spr = new Float32Array(SPR_N * 4), sprSeed = new Float32Array(SPR_N * 3);
for (let i = 0; i < SPR_N; i++) { const a = Math.random() * TAU, sp = 1 + Math.random() * 2.5; sprSeed[i * 3] = Math.cos(a) * sp; sprSeed[i * 3 + 1] = Math.sin(a) * sp; sprSeed[i * 3 + 2] = Math.random(); }
const sprVAO = gl.createVertexArray(), sprVB = gl.createBuffer();
gl.bindVertexArray(sprVAO); gl.bindBuffer(gl.ARRAY_BUFFER, sprVB); gl.bufferData(gl.ARRAY_BUFFER, spr, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
function drawSpray(W, H, time) {
  if (!WATERFALL.base) return; const B = WATERFALL.base; if (Math.hypot(B[0] - cam.pos[0], B[2] - cam.pos[2]) > 180) return;
  for (let i = 0; i < SPR_N; i++) { const ph = (time * 0.45 + sprSeed[i * 3 + 2]) % 1;
    spr[i * 4] = B[0] + sprSeed[i * 3] * ph * 1.6; spr[i * 4 + 1] = B[1] + 0.3 + Math.sin(ph * PI) * (1.2 + sprSeed[i * 3 + 2] * 1.5); spr[i * 4 + 2] = B[2] + sprSeed[i * 3 + 1] * ph * 1.6; spr[i * 4 + 3] = ph; }
  gl.bindBuffer(gl.ARRAY_BUFFER, sprVB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, spr);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  progPt.use().m('uVP', VIEW.vp).f('uRes', W * 1.4, H * 1.4).f('uLogK', LOGK).v3('uCol', vadd(sc3(L.sky, 0.9), sc3(L.sunC, 0.08)));
  gl.bindVertexArray(sprVAO); gl.drawArrays(gl.POINTS, 0, SPR_N);
  gl.depthMask(true); gl.disable(gl.BLEND);
}
window.__VEG = VEG; window.__REEDS = REEDS;
