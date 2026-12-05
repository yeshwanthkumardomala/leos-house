// ---------- 🎨 Making: kolam in the courtyard, clay that dries, a painting easel, pebble art, paper boats and planes, a music corner ----------
// ---- kolam: draw on the courtyard stones with rice-flour colours; symmetry makes neat patterns; rain washes it away ----
const KOLAM = { x0: -3, z0: -3, size: 6, y: -0.15, on: false, col: '#f4efe4', sym: 8, last: null };
const KC = (() => { const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const ctx = cv.getContext('2d'); ctx.lineCap = ctx.lineJoin = 'round';
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { N, cv, ctx, tex, dirty: false, saveT: 0, fadeT: 0 }; })();
try { const s = store.get('kolam1'); if (s) { const im = new Image(); im.onload = () => { KC.ctx.drawImage(im, 0, 0); KC.dirty = true; }; im.src = s; } } catch (e) { }
function kolamHit(sx, sy) { const { ro, rd } = screenRay(sx, sy); if (rd[1] >= -0.01) return null; const t = (KOLAM.y - ro[1]) / rd[1], p = vadd(ro, vsc(rd, t)), u = (p[0] - KOLAM.x0) / KOLAM.size, v = (p[2] - KOLAM.z0) / KOLAM.size;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? { x: u * KC.N, y: v * KC.N } : null; }
function kolamLine(a, b) { const c = KC.N / 2, ctx = KC.ctx; ctx.strokeStyle = KOLAM.col; ctx.lineWidth = 9;
  for (let i = 0; i < KOLAM.sym; i++) { const ang = i * TAU / Math.min(KOLAM.sym, 4) / (KOLAM.sym > 4 ? 2 : 1), mir = KOLAM.sym > 4 && i % 2;
    const tr = p => { let x = p.x - c, y = p.y - c; if (mir) y = -y; const ca = Math.cos(ang), sa = Math.sin(ang); return [c + x * ca - y * sa, c + x * sa + y * ca]; };
    if (KOLAM.sym === 1 && i) break; const A = tr(a), B = tr(b); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); }
  KC.dirty = true; }
function kolamDot(p) { const c = KC.N / 2, ctx = KC.ctx; ctx.fillStyle = KOLAM.col; for (let i = 0; i < 4; i++) { const a = i * PI / 2, x = p.x - c, y = p.y - c; ctx.beginPath(); ctx.arc(c + x * Math.cos(a) - y * Math.sin(a), c + x * Math.sin(a) + y * Math.cos(a), 7, 0, TAU); ctx.fill(); } KC.dirty = true; }
canvas.addEventListener('pointerdown', e => { if (!KOLAM.on || e.button > 0) return; const r = canvas.getBoundingClientRect(), h = kolamHit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!h) return;
  e.stopImmediatePropagation(); canvas.setPointerCapture(e.pointerId); KOLAM.last = h; KOLAM.id = e.pointerId; KOLAM.moved = 0; }, true);
canvas.addEventListener('pointermove', e => { if (!KOLAM.last || e.pointerId !== KOLAM.id) return; e.stopImmediatePropagation(); const r = canvas.getBoundingClientRect(), h = kolamHit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!h) return; kolamLine(KOLAM.last, h); KOLAM.moved += Math.hypot(h.x - KOLAM.last.x, h.y - KOLAM.last.y); KOLAM.last = h; }, true);
canvas.addEventListener('pointerup', e => { if (!KOLAM.last || e.pointerId !== KOLAM.id) return; e.stopImmediatePropagation(); if (KOLAM.moved < 4) kolamDot(KOLAM.last); KOLAM.last = null; }, true);
function kolamTick(dt) {
  if (L.rain > 0.3 && (KC.fadeT -= dt) < 0) { KC.fadeT = 0.5; const ctx = KC.ctx; ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${0.03 * L.rain})`; ctx.fillRect(0, 0, KC.N, KC.N); ctx.globalCompositeOperation = 'source-over'; KC.dirty = true; }
  if (KC.dirty) { gl.bindTexture(gl.TEXTURE_2D, KC.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, KC.cv); gl.generateMipmap(gl.TEXTURE_2D); KC.dirty = false; KC.saveT = 2; }
  if (KC.saveT > 0 && (KC.saveT -= dt) <= 0) { try { store.set('kolam1', KC.cv.toDataURL('image/png')); } catch (e) { } }
}
RESET_HOOKS.push(pick => { if (!pick) { KC.ctx.clearRect(0, 0, KC.N, KC.N); KC.dirty = true; } });
// ---- clay: shape a pot, an elephant or a little house from river clay; it dries from dark to terracotta ----
const clayCol = wet => wet ? [0.32, 0.2, 0.13] : [0.72, 0.42, 0.26];
const CLAYG = { pot: (g, c) => { g.cyl(0, 0, 0, 0.07, 0.12, 14, c, M.CLAY, { r2: 0.05 }); g.ell(0, 0.08, 0, 0.09, 0.06, 0.09, c, M.CLAY, 12); },
  elephant: (g, c) => { g.ell(0, 0.08, 0, 0.09, 0.06, 0.055, c, M.CLAY, 10); g.ell(0.09, 0.1, 0, 0.04, 0.04, 0.035, c, M.CLAY, 8); g.cyl(0.12, 0.04, 0, 0.012, 0.06, 6, c, M.CLAY, { rz: 0.3 }); for (const [x, z] of [[-0.05, -0.03], [-0.05, 0.03], [0.05, -0.03], [0.05, 0.03]]) g.cyl(x, 0, z, 0.016, 0.05, 6, c, M.CLAY); },
  hut: (g, c) => { g.box(0, 0.05, 0, 0.14, 0.1, 0.12, c, M.CLAY); g.box(0, 0.12, 0, 0.17, 0.04, 0.15, c.map(x => x * 0.9), M.CLAY, { rx: 0 }); } };
for (const k in CLAYG) CAT['clay_' + k] = ['Clay ' + k, 'Making', g => CLAYG[k](g, clayCol(true)), { mass: 0.3 }, false, true];
const clayDry = {}; for (const k in CLAYG) { const g = new GB(); CLAYG[k](g, clayCol(false)); clayDry[k] = buildMesh(gl, g); }
function clayTick(dt) { for (const o of objs) { if (!o.d.built || !o.d.built.startsWith('clay_') || o.dried) continue; o.wetT = (o.wetT || 0) + dt * (L.day > 0.3 && L.rain < 0.2 ? 1 : 0.2); if (o.wetT > 120) { o.dried = true; o.mesh = clayDry[o.d.built.slice(5)]; toast(`Your ${o.label.toLowerCase()} has dried in the sun`, 1600); } } }
// ---- pebble art and cairns: smooth stones that stack ----
CAT.pebble = ['Pebble', 'Making', g => { srand(3); g.ell(0, 0.025, 0, 0.05, 0.025, 0.04, [0.5, 0.48, 0.44], M.STONE, 9, { lumpy: 0.1 }); }, { mass: 0.3, shapes: [SB(0, 0.025, 0, 0.09, 0.05, 0.07)] }, false, true];
CAT.flatstone = ['Flat stone', 'Making', g => { srand(5); g.ell(0, 0.03, 0, 0.14, 0.03, 0.11, [0.45, 0.43, 0.4], M.STONE, 10, { lumpy: 0.08 }); }, { mass: 1.5, shapes: [SB(0, 0.03, 0, 0.26, 0.06, 0.2)] }, false, true];
// ---- the painting easel: tap it to paint what is in front of it, with the world's own brush strokes ----
const EASEL = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384; const ctx = cv.getContext('2d'); ctx.fillStyle = '#efe7d6'; ctx.fillRect(0, 0, 512, 384);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return { cv, ctx, tex, req: null }; })();
try { const s = store.get('paint1'); if (s) { const im = new Image(); im.onload = () => { EASEL.ctx.drawImage(im, 0, 0, 512, 384); gl.bindTexture(gl.TEXTURE_2D, EASEL.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, EASEL.cv); }; im.src = s; } } catch (e) { }
CAT.easel = ['Painting easel', 'Making', g => { const w = [0.45, 0.32, 0.2]; g.cyl(-0.3, 0, 0.1, 0.02, 1.6, 6, w, M.WOOD, { rz: 0.12 }); g.cyl(0.3, 0, 0.1, 0.02, 1.6, 6, w, M.WOOD, { rz: -0.12 }); g.cyl(0, 0, -0.35, 0.02, 1.6, 6, w, M.WOOD, { rx: -0.25 }); g.box(0, 0.75, 0.1, 0.7, 0.03, 0.06, w, M.WOOD);
  g.quad([0.32, 0.78, 0.13], [-0.32, 0.78, 0.13], [-0.32, 1.26, 0.13], [0.32, 1.26, 0.13], [1, 1, 1], 49, [[1, 0], [0, 0], [0, 1], [1, 1]], [0, 0, 1]); g.box(0, 1.02, 0.11, 0.68, 0.5, 0.02, [0.9, 0.87, 0.8], M.PAINT); }, { mass: 4, shapes: [SB(0, 0.8, 0, 0.7, 1.6, 0.5)] }];
function paintNow(o) { EASEL.req = o; toast('🎨 Painting what the easel sees…', 1500); }
function paintCapture() { // called right after a frame is drawn: copy the view, give it brush texture, put it on the easel
  if (!EASEL.req) return; EASEL.req = null; const ctx = EASEL.ctx; ctx.filter = 'saturate(1.15) contrast(1.05) blur(1px)'; ctx.drawImage(canvas, 0, 0, 512, 384); ctx.filter = 'none';
  for (let i = 0; i < 1800; i++) { const x = Math.random() * 512, y = Math.random() * 384, d = ctx.getImageData(x | 0, y | 0, 1, 1).data; ctx.strokeStyle = `rgba(${d[0]},${d[1]},${d[2]},0.55)`; ctx.lineWidth = 3 + Math.random() * 4; const a = Math.random() * PI; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); ctx.stroke(); }
  gl.bindTexture(gl.TEXTURE_2D, EASEL.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, EASEL.cv); try { store.set('paint1', EASEL.cv.toDataURL('image/jpeg', 0.8)); } catch (e) { }
  if (typeof albumAdd === 'function') albumAdd(EASEL.cv.toDataURL('image/jpeg', 0.85), 'Painting on the easel'); toast('🖼 Painted! It\'s on the easel and in your album', 2200);
}
// ---- music corner: bottles with water (different notes), a clay pot drum and bamboo chimes; record a loop ----
const NOTES = [523, 587, 659, 784, 880];
NOTES.forEach((f, i) => { CAT['bottle' + i] = ['Bottle ' + 'CDEGA'[i], 'Music', g => { g.cyl(0, 0, 0, 0.04, 0.2, 12, [0.3, 0.55, 0.45], M.GLASS || M.METAL, { r2: 0.025 }); g.cyl(0, 0.002, 0, 0.037, 0.04 + i * 0.03, 12, [0.2, 0.4, 0.6], 34); }, { mass: 0.4 }, false, true]; });
CAT.potdrum = ['Pot drum', 'Music', g => potG(g, 0.16, 0.3, C.clay), { mass: 3 }];
CAT.chime = ['Bamboo chimes', 'Music', g => { g.box(0, 1.4, 0, 0.5, 0.03, 0.03, [0.45, 0.32, 0.2], M.WOOD); for (let i = 0; i < 5; i++) g.cyl(-0.2 + i * 0.1, 1.38 - 0.2 - i * 0.05, 0, 0.018, 0.2 + i * 0.05, 6, [0.62, 0.56, 0.3], M.BAMBOO); g.cyl(0, 0, 0, 0.02, 1.4, 6, [0.45, 0.32, 0.2], M.WOOD); }, { shapes: [SC(0, 0, 0, 0.05, 1.4)] }, true];
const MUSIC = { rec: false, t0: 0, events: [], loop: null, playT: 0 };
function playNote(kind, i) { if (!AUD.ctx || !S.sound) return;
  if (kind === 'bottle') { tone(NOTES[i], 0.25, 0.9); tone(NOTES[i] * 2, 0.06, 0.5); } else if (kind === 'drum') { tone(110, 0.5, 0.35); sndHit(2.5, 'soft', 'drum' + Math.random()); } else for (let k = 0; k < 3; k++) setTimeout(() => tone(NOTES[(i + k * 2) % 5] * 1.5, 0.12, 1.2), k * 90);
  if (MUSIC.rec) MUSIC.events.push([performance.now() - MUSIC.t0, kind, i]); }
function musicTap(o) { const b = o.d.built; if (b.startsWith('bottle')) { playNote('bottle', +b.slice(6)); return true; } if (b === 'potdrum') { playNote('drum', 0); return true; } if (b === 'chime') { playNote('chime', Math.floor(Math.random() * 5)); return true; } return false; }
function musicRec() { if (MUSIC.rec) { MUSIC.rec = false; MUSIC.loop = MUSIC.events.length ? { ev: MUSIC.events.slice(), len: Math.max(1500, performance.now() - MUSIC.t0) } : null; toast(MUSIC.loop ? `Loop recorded · ${MUSIC.loop.ev.length} notes · playing` : 'Nothing played', 1600); MUSIC.playT = performance.now(); MUSIC.played = 0; }
  else { MUSIC.rec = true; MUSIC.t0 = performance.now(); MUSIC.events = []; MUSIC.loop = null; toast('● Recording · tap bottles, the pot drum or the chimes · press again to stop', 2400); } }
function musicTick() { const L0 = MUSIC.loop; if (!L0 || MUSIC.rec) return; const t = performance.now() - MUSIC.playT; if (t > L0.len) { MUSIC.playT += L0.len; MUSIC.played = 0; return; }
  while (MUSIC.played < L0.ev.length && L0.ev[MUSIC.played][0] <= t) { const [, k, i] = L0.ev[MUSIC.played++]; const r = MUSIC.rec; MUSIC.rec = false; playNote(k, i); MUSIC.rec = r; } }
// ---- paper crafts: with a sheet in hand, O folds a boat, L folds a plane ----
CAT.pboat = ['Paper boat', 'Bits', g => { const c = PAPERC; g.tri([-0.1, 0.02, 0], [0.1, 0.02, 0], [0, 0.1, 0], c, M.PAGE); g.quad([-0.1, 0.02, -0.04], [0.1, 0.02, -0.04], [0.07, 0, 0], [-0.07, 0, 0], c, M.PAGE); g.quad([-0.07, 0, 0], [0.07, 0, 0], [0.1, 0.02, 0.04], [-0.1, 0.02, 0.04], c, M.PAGE); }, { mass: 0.01, shapes: [SB(0, 0.02, 0, 0.2, 0.04, 0.08)] }, false, true];
CAT.pplane = ['Paper plane', 'Bits', g => { const c = PAPERC; g.tri([0.14, 0.01, 0], [-0.1, 0.01, 0.09], [-0.1, 0.02, 0], c, M.PAGE); g.tri([0.14, 0.01, 0], [-0.1, 0.02, 0], [-0.1, 0.01, -0.09], c, M.PAGE); g.tri([0.14, 0.01, 0], [-0.1, -0.02, 0], [-0.1, 0.02, 0], c, M.PAGE); }, { mass: 0.005, shapes: [SB(0, 0.01, 0, 0.24, 0.03, 0.12)] }, false, true];
function fold(kind) { if (!grab || !grab.carry || !grab.o.d.paper || grab.o.d.paper.kind !== 'sheet') return; const s = grab.o, p = s.body.position; hideObj(s); const o = spawnObj(kind, [p.x, p.y, p.z], -cam.yaw + PI / 2); o.d.harvest = true; o.d.floats = kind === 'pboat'; o.d.glide = kind === 'pplane'; grabStart(o, [p.x, p.y, p.z], true); holdBegin(); sndPaper(1.2); say(kind === 'pboat' ? 'Folded a paper boat · float it on the pond or stream' : 'Folded a paper plane · hold T and let go to throw it'); }
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.repeat || !grab || !grab.carry) return; const k = e.key.toLowerCase(); if (k === 'o') fold('pboat'); if (k === 'l') fold('pplane'); });
// boats float and drift with the stream; planes glide
PRESTEP.push(dt => { for (const o of objs) { if (!o.d.built || !o.inWorld) continue; const b = o.body, p = b.position;
  if (o.d.floats || o.d.built === 'tbucket' || o.d.built === 'ball' || o.d.built === 'plank') { let wy = null, cur = [0, 0];
    if (pondOn() && Math.hypot(p.x - POND.x, p.z - POND.z) < POND.R) wy = POND.wy + LIFE.pondRise;
    const s = streamNear(p.x, p.z); if (s && s.d < STREAM.w / 2) { wy = s.y + 0.32; const i = STREAM_PTS.findIndex(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 3); if (i >= 0 && STREAM_PTS[i + 1]) { const q = STREAM_PTS[i], r = STREAM_PTS[i + 1], L0 = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; cur = [(r[0] - q[0]) / L0 * 0.8, (r[1] - q[1]) / L0 * 0.8]; } }
    if (wy !== null && p.y < wy + 0.05) { const depth = wy + 0.05 - p.y; b.applyForce(new Vec3(cur[0] * b.mass * 2, Math.min(depth * 60, 9.8 * 1.6) * b.mass * (o.d.floats ? 3 : 1), cur[1] * b.mass * 2), b.position); b.velocity.scale(0.985, b.velocity); b.wakeUp(); } }
  if (o.d.glide && !(grab && grab.o === o)) { const v = b.velocity, sp = v.length(); if (sp > 1.2) { b.applyForce(new Vec3(0, Math.min(9.8, sp * sp * 0.55) * b.mass, 0), b.position); const d = 0.03 * sp * b.mass; b.applyForce(new Vec3(-v.x * d, -v.y * d * 0.3, -v.z * d), b.position); } } } });
// ---- the Making tab in the Build tray ----
function makeTools(mk) {
  const k = mk(KOLAM.on ? '✓ Drawing kolam' : '🌸 Draw kolam', () => { KOLAM.on = !KOLAM.on; BUILD.item = null; trayRender(); if (KOLAM.on) { toast('Draw on the courtyard stones · tap for dots', 2200); } }); if (KOLAM.on) k.classList.add('on');
  if (KOLAM.on) { for (const [n, c] of [['Rice white', '#f4efe4'], ['Red', '#c8321e'], ['Yellow', '#f0b414'], ['Green', '#3c9b46'], ['Blue', '#2d5fb4']]) { const b = mk('●', () => { KOLAM.col = c; trayRender(); }); b.title = n; b.style.color = c; if (KOLAM.col === c) b.classList.add('on'); }
    mk('Symmetry ×' + KOLAM.sym, () => { KOLAM.sym = KOLAM.sym === 8 ? 4 : KOLAM.sym === 4 ? 1 : 8; trayRender(); }); mk('Wipe', () => { KC.ctx.clearRect(0, 0, KC.N, KC.N); KC.dirty = true; }); }
  mk(MUSIC.rec ? '■ Stop recording' : '● Record loop', () => { musicRec(); trayRender(); }); if (MUSIC.loop) mk('⏹ Stop loop', () => { MUSIC.loop = null; trayRender(); });
}
TABS.splice(TABS.indexOf('Paint'), 0, 'Making', 'Music');
