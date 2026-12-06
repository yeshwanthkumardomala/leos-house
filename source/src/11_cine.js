// ---------- cinematography: lens, focus, handheld, follow, camera paths, quick moves, shot list, frame-by-frame video render ----------
const CINE = { keys: [], cur: -1, shots: [], play: null, queue: null, driving: false, aiming: false, busy: false, target: null, pick: null, focusNow: 3, chaseOff: null, chaseVel: [0, 0, 0], cancel: false };
{ const c = store.get('cine1'); if (c) { CINE.keys = c.keys || []; CINE.shots = c.shots || []; } }
const saveCine = () => store.set('cine1', { keys: CINE.keys, shots: CINE.shots });

function setFov(deg) { S.fov = deg; cam.fov = deg * DEG; S.mm = Math.round(12 / Math.tan(deg * DEG / 2)); syncUI('mm'); saveSettings(); }

// colour looks: shadow tint, highlight tint, lift, contrast, black-and-white, saturation
const REND = { i: 0, n: 0, fps: 30 };
const GRADES = {
  natural: { sh: [1, 1, 1], hi: [1, 1, 1], lift: [0, 0, 0], c: 1, bw: 0, s: 1 },
  golden: { sh: [1.0, 0.95, 0.88], hi: [1.08, 0.99, 0.84], lift: [0.025, 0.012, 0], c: 1.04, bw: 0, s: 1.08 },
  monsoon: { sh: [0.86, 0.97, 1.02], hi: [0.95, 1.0, 1.0], lift: [0, 0.018, 0.026], c: 0.96, bw: 0, s: 0.8 },
  film: { sh: [0.95, 0.98, 1.0], hi: [1.04, 1.0, 0.92], lift: [0.04, 0.032, 0.028], c: 1.08, bw: 0, s: 0.88 },
  teal: { sh: [0.78, 1.0, 1.08], hi: [1.1, 0.98, 0.84], lift: [0, 0.012, 0.022], c: 1.1, bw: 0, s: 1.1 },
  bw: { sh: [1, 1, 1], hi: [1, 1, 1], lift: [0.02, 0.02, 0.02], c: 1.16, bw: 1, s: 1 },
  night: { sh: [0.78, 0.88, 1.12], hi: [0.88, 0.95, 1.1], lift: [0.0, 0.01, 0.03], c: 1.05, bw: 0, s: 0.7 }
};
function letterBars(W, H) { const r = +S.bars; if (!r) return 0; const a = W / H; return r <= a ? 0 : (1 - a / r) / 2; }

// handheld: smooth layered wobble, the same for live view and rendered frames
const SHAKE = { off: null, light: { r: 0.0035, p: 0.004, f: 0.55, bob: 0 }, walk: { r: 0.007, p: 0.012, f: 1.1, bob: 0.018 }, heavy: { r: 0.016, p: 0.028, f: 1.9, bob: 0.03 } };
const wob = (t, s) => Math.sin(t * 1.13 + s) * 0.5 + Math.sin(t * 2.71 + s * 2.3) * 0.3 + Math.sin(t * 5.37 + s * 3.9) * 0.2;
function camShake(t) {
  const k = SHAKE[S.shake]; if (!k || CINE.pick) return [0, 0, 0, [0, 0, 0]];
  const f = t * k.f * 2;
  return [wob(f, 1) * k.r, wob(f, 7) * k.r * 0.8 + Math.abs(Math.sin(t * 5.2)) * k.bob * 0.15, wob(f, 13) * k.r * 0.6, [wob(f, 3) * k.p, wob(f, 5) * k.p * 0.6 + Math.sin(t * 10.4) * k.bob * 0.4, wob(f, 9) * k.p]];
}

// what the camera sees along a ray: walls, floors, furniture, ground
function sceneRayT(ro, rd, withObjs = true) {
  let best = 120;
  if (rd[1] < -1e-4) best = Math.min(best, (-0.2 - ro[1]) / rd[1]);
  for (const b of SB_AABB) {
    let t0 = 0, t1 = best, ok = true;
    for (let k = 0; k < 3 && ok; k++) {
      if (Math.abs(rd[k]) < 1e-9) { if (ro[k] < b[k] || ro[k] > b[k + 3]) ok = false; continue; }
      let ta = (b[k] - ro[k]) / rd[k], tb = (b[k + 3] - ro[k]) / rd[k]; if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) ok = false;
    }
    if (ok && t0 > 0.02 && t0 < best) best = t0;
  }
  if (withObjs) for (const o of objs) { const B = o.body.position; const dx = B.x - ro[0], dy = B.y - ro[1], dz = B.z - ro[2], along = dx * rd[0] + dy * rd[1] + dz * rd[2];
    if (along < 0 || along - o.rad > best) continue; const perp2 = dx * dx + dy * dy + dz * dz - along * along; if (perp2 > o.rad * o.rad) continue;
    const t = rayObj(ro, rd, o); if (t > 0.02 && t < best) best = t; }
  return best;
}
const targetPos = () => { const o = CINE.target; if (!o) return null; const b = o.body.position; return [b.x, b.y, b.z]; };
function aimPoint() { const tp = targetPos(); if (tp) return tp; const f = camFwd(); return vadd(cam.pos, vsc(f, Math.min(sceneRayT(cam.pos, f), 30))); }

// depth of field from a real lens: focal length (from the lens slider), f-stop and focus distance
function lensDof(H) {
  const N = +S.fstop; if (!N) return null;
  const f = 0.012 / Math.tan(cam.fov / 2), S1 = Math.max(CINE.focusNow, f + 0.05);
  return { k: (f * f / N) / (S1 - f) / 0.024 * H, focus: S1, maxR: Math.max(4, H * 0.02) };
}
let focusFrame = 0;
function updateFocus(dt) {
  let want = CINE.focusNow;
  if (S.focusMode === 'manual') want = S.focus;
  else if (S.focusMode === 'target' && CINE.target) want = vlen(vsub(targetPos(), cam.pos));
  else if ((focusFrame++ & 3) === 0 || CINE.busy) want = CINE.autoWant = sceneRayT(cam.pos, camFwd());
  else want = CINE.autoWant || want;
  if (CINE.play && S.focusMode === 'manual' && CINE.play.focus != null) want = CINE.play.focus;
  const k = clamp(1 - Math.exp(-Math.max(0, dt) * (S.focusMode === 'manual' ? 9 : 5)), 0, 1); if (!isFinite(want)) want = 10; if (!isFinite(CINE.focusNow)) CINE.focusNow = want;
  CINE.focusNow = clamp(CINE.focusNow + (want - CINE.focusNow) * k, 0.3, 500);
}

// ---- camera path: Catmull-Rom through the points, angles unwrapped, timing per segment ----
const keyNow = () => ({ pos: cam.pos.slice(), yaw: cam.yaw, pitch: cam.pitch, roll: cam.roll || 0, fov: cam.fov, focus: +CINE.focusNow.toFixed(2), seg: 3 });
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
function pathPrep(K) {
  const yaws = [K[0].yaw]; for (let i = 1; i < K.length; i++) { let d = K[i].yaw - yaws[i - 1]; while (d > PI) d -= TAU; while (d < -PI) d += TAU; yaws.push(yaws[i - 1] + d); }
  const T = [0]; for (let i = 1; i < K.length; i++) T.push(T[i - 1] + Math.max(0.1, K[i].seg || 3));
  return { K, yaws, T, total: T[T.length - 1] };
}
function pathAt(P, u) { // u = seconds along the path (after easing)
  const { K, yaws, T } = P, n = K.length; let i = 0; while (i < n - 2 && u > T[i + 1]) i++;
  const s = clamp((u - T[i]) / (T[i + 1] - T[i]), 0, 1), a = Math.max(0, i - 1), b = i, c = i + 1, d = Math.min(n - 1, i + 2);
  const f = (get) => cr(get(a), get(b), get(c), get(d), s);
  return { pos: [0, 1, 2].map(k => f(j => K[j].pos[k])), yaw: f(j => yaws[j]), pitch: clamp(f(j => K[j].pitch), -1.55, 1.55), roll: f(j => K[j].roll || 0), fov: clamp(f(j => K[j].fov), 8 * DEG, 110 * DEG), focus: Math.max(0.2, f(j => K[j].focus || 3)) };
}
function cinePlay(K = CINE.keys, easeName = S.kEase, onEnd) {
  if (!K || K.length < 2) { toast('Add at least two camera points first'); return false; }
  setCamMode('fly'); cam.anim = null; lookT = null;
  CINE.play = { P: pathPrep(K), t: 0, e: easeName, onEnd, focus: null }; CINE.driving = true; $('cPlay').textContent = 'Stop'; $('cPlay').classList.add('on'); return true;
}
function cineStop() { if (!CINE.play && !CINE.queue) return; CINE.play = null; CINE.queue = null; CINE.driving = S.follow === 'chase' && !!CINE.target; $('cPlay').textContent = 'Play path'; $('cPlay').classList.remove('on'); }
function playShots(list, onAll) {
  const q = list.slice(); if (!q.length) { toast('Save a shot first'); return false; }
  const next = () => { const s = q.shift(); if (!s) { CINE.queue = null; cineStop(); if (onAll) onAll(); return; } cinePlay(s.keys, s.ease || 'smooth', next); CINE.queue = q; };
  next(); return true;
}
function cineUpdate(dt) {
  updateFocus(dt);
  const tp = targetPos();
  CINE.aiming = S.follow === 'aim' && !!tp;
  if (CINE.play) {
    const p = CINE.play; p.t += dt; const tot = p.P.total, x = clamp(p.t / tot, 0, 1);
    const v = pathAt(p.P, (ease[p.e] || ease.smooth)(x) * tot);
    cam.pos = v.pos; cam.yaw = v.yaw; cam.pitch = v.pitch; cam.roll = v.roll; cam.fov = v.fov; S.fov = v.fov / DEG; p.focus = v.focus;
    if (CINE.aiming) aimAt(tp, 1);
    if (x >= 1) { if ($('cLoop').checked && !CINE.queue && !CINE.busy) p.t = 0; else { const cb = p.onEnd; CINE.play = null; if (cb) cb(); else cineStop(); } }
    return true;
  }
  if (S.follow === 'chase' && tp) {
    if (!CINE.chaseOff) CINE.chaseOff = vsub(cam.pos, tp);
    const want = vadd(tp, CINE.chaseOff), k = 1 - Math.exp(-dt * 3.5);
    cam.pos = vadd(cam.pos, vsc(vsub(want, cam.pos), k)); aimAt(tp, 1 - Math.exp(-dt * 8)); CINE.driving = true; return true;
  }
  CINE.driving = false;
  if (CINE.aiming) aimAt(tp, 1 - Math.exp(-dt * 6));
  return false;
}
function aimAt(p, k) {
  const d = vnorm(vsub(p, cam.pos)), yaw = Math.atan2(d[0], -d[2]), pitch = Math.asin(clamp(d[1], -1, 1));
  let dy = yaw - cam.yaw; while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU;
  cam.yaw += dy * k; cam.pitch += (pitch - cam.pitch) * k;
}
function cineFollowChanged() {
  CINE.chaseOff = null;
  if (S.follow !== 'off' && !CINE.target) { toast('Pick a target first, then choose Follow'); }
  if (S.follow === 'chase') setCamMode('fly');
}

// ---- quick moves, built from the current view ----
function horizFwd() { return vnorm([Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)]); }
const lookKey = (pos, at, fov = cam.fov, seg = 3) => { const v = camLook(pos, at, fov); return { pos: v.pos, yaw: v.yaw, pitch: v.pitch, roll: 0, fov, focus: vlen(vsub(at, pos)), seg }; };
const THROUGH = [[0, 1.8, 24, 0, 1.6, 9], [0, 1.7, 13.5, 0, 1.6, 6], [0, 1.65, 9.6, 0, 1.4, 4], [0, 1.65, 6.8, 0, 1.2, 1], [-1.6, 1.9, 2.2, -4, 2.2, -3], [-4.0, 3.6, -3.8, -6, 4.4, -7],
  [-4.2, 4.75, -6.6, -7.5, 4.0, -7.2], [-7.4, 4.6, -7.6, -7.6, 3.6, -5.5]];
function quickMove(m) {
  const D = S.kDur, tp = aimPoint(), pos = cam.pos.slice(), f = horizFwd(), rt = [-f[2], 0, f[0]], dist = vlen(vsub(tp, pos)); let K;
  const here = { ...keyNow(), seg: 0 };
  if (m === 'dolly') K = [here, { ...keyNow(), pos: vadd(pos, vsc(f, Math.min(3, dist * 0.6))), seg: D }];
  else if (m === 'truck') K = [here, { ...keyNow(), pos: vadd(pos, vsc(rt, 3)), seg: D }];
  else if (m === 'orbit') {
    const r = Math.max(1, Math.hypot(pos[0] - tp[0], pos[2] - tp[2])), th0 = Math.atan2(pos[0] - tp[0], pos[2] - tp[2]); K = [];
    for (let i = 0; i <= 8; i++) { const th = th0 + i / 8 * TAU, p = [tp[0] + Math.sin(th) * r, pos[1], tp[2] + Math.cos(th) * r]; K.push(lookKey(p, tp, cam.fov, i ? D / 8 : 0)); }
  }
  else if (m === 'craneUp') K = [lookKey(pos, tp, cam.fov, 0), lookKey(vadd(pos, [0, 2.6, 0]), tp, cam.fov, D)];
  else if (m === 'craneDown') K = [lookKey(vadd(pos, [0, 2.6, 0]), tp, cam.fov, 0), lookKey(pos, tp, cam.fov, D)];
  else if (m === 'push') K = [lookKey(pos, tp, cam.fov, 0), lookKey(vadd(pos, vsc(vsub(tp, pos), 0.55)), tp, cam.fov * 0.85, D)];
  else if (m === 'reveal') { const low = [pos[0], Math.max(pos[1] - 1.1, 0.35), pos[2]]; K = [{ ...here, pos: low, pitch: -0.75 }, lookKey(vadd(vsub(pos, vsc(f, 1.6)), [0, 0.7, 0]), tp, cam.fov, D)]; }
  else if (m === 'drone') K = droneKeys();
  else if (m === 'through') { const sg = Math.max(2.2, D / 3); K = THROUGH.map((q, i) => lookKey([q[0], q[1], q[2]], [q[3], q[4], q[5]], 78 * DEG, i ? sg : 0)); }
  if (!K) return; S.ghost = true; $('ghost').checked = true;
  CINE.keys = K; CINE.cur = K.length - 1; saveCine(); renderKeys(); cinePlay();
}

// ---- path editing UI ----
function cineAddKey() { const k = keyNow(); const at = CINE.cur >= 0 ? CINE.cur + 1 : CINE.keys.length; if (!CINE.keys.length) k.seg = 0; CINE.keys.splice(at, 0, k); CINE.cur = at; saveCine(); renderKeys(); toast('Point ' + (at + 1) + ' added'); }
function renderKeys() {
  const box = $('cKeys'); box.textContent = '';
  CINE.keys.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; if (i === CINE.cur) b.className = 'cur';
    b.onclick = () => { cineStop(); CINE.cur = i; setCamMode('fly'); cam.anim = null; setCam(k); cam.roll = k.roll || 0; S.fov = k.fov / DEG; S.mm = Math.round(12 / Math.tan(k.fov / 2)); syncUI('mm'); renderKeys(); };
    box.appendChild(b); });
  if (!CINE.keys.length) { const n = document.createElement('span'); n.className = 'note'; n.textContent = 'No points yet'; box.appendChild(n); }
  const seg = CINE.cur > 0 ? CINE.keys[CINE.cur] : null; $('cSegRow').hidden = !seg;
  if (seg) { $('cSeg').value = seg.seg; $('o_cSeg').textContent = seg.seg + 's'; }
  const tot = CINE.keys.length > 1 ? pathPrep(CINE.keys).total : 0; $('cPlay').title = tot ? 'Path is ' + tot.toFixed(1) + ' seconds' : '';
  renderShots();
}
function renderShots() {
  const box = $('cShots'); box.textContent = '';
  CINE.shots.forEach((s, i) => {
    const r = document.createElement('div'); r.className = 'shotRow';
    const n = document.createElement('span'); n.textContent = `${s.name} · ${pathPrep(s.keys).total.toFixed(1)}s`; r.appendChild(n);
    const mk = (t, lab, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', lab); b.onclick = fn; r.appendChild(b); };
    mk('▶', 'Play ' + s.name, () => cinePlay(s.keys, s.ease));
    mk('Edit', 'Load ' + s.name + ' into the path', () => { CINE.keys = s.keys.map(k => ({ ...k, pos: k.pos.slice() })); CINE.cur = 0; S.kEase = s.ease || 'smooth'; syncUI(); saveCine(); renderKeys(); toast(s.name + ' is in the path'); });
    mk('↑', 'Move ' + s.name + ' up', () => { if (i) { [CINE.shots[i - 1], CINE.shots[i]] = [CINE.shots[i], CINE.shots[i - 1]]; saveCine(); renderShots(); } });
    mk('✕', 'Delete ' + s.name, () => { CINE.shots.splice(i, 1); saveCine(); renderShots(); });
    box.appendChild(r);
  });
}
$('cAdd').onclick = cineAddKey;
$('cRep').onclick = () => { if (CINE.cur < 0) { toast('Pick a point first'); return; } const seg = CINE.keys[CINE.cur].seg; CINE.keys[CINE.cur] = { ...keyNow(), seg }; saveCine(); renderKeys(); toast('Point ' + (CINE.cur + 1) + ' replaced'); };
$('cDel').onclick = () => { if (CINE.cur < 0) return; CINE.keys.splice(CINE.cur, 1); if (CINE.keys[0]) CINE.keys[0].seg = 0; CINE.cur = Math.min(CINE.cur, CINE.keys.length - 1); saveCine(); renderKeys(); };
$('cClear').onclick = () => { CINE.keys = []; CINE.cur = -1; saveCine(); renderKeys(); };
$('cSeg').oninput = e => { const k = CINE.keys[CINE.cur]; if (!k) return; k.seg = +e.target.value; $('o_cSeg').textContent = k.seg + 's'; saveCine(); };
$('cPlay').onclick = () => { if (CINE.play) cineStop(); else cinePlay(); };
$('cMoves').onclick = e => { const m = e.target.dataset && e.target.dataset.m; if (m) quickMove(m); };
$('cSaveShot').onclick = () => { if (CINE.keys.length < 2) { toast('Add at least two camera points first'); return; } const name = 'Shot ' + (CINE.shots.length + 1); CINE.shots.push({ name, keys: CINE.keys.map(k => ({ ...k, pos: k.pos.slice() })), ease: S.kEase }); saveCine(); renderShots(); toast(name + ' saved'); };
$('cPlayAll').onclick = () => playShots(CINE.shots);
$('cTapFocus').onclick = () => { CINE.pick = 'focus'; $('panel').hidden = true; $('bPanel').classList.remove('on'); toast('Tap what should be sharp', 3000); };
$('cTarget').onclick = () => { CINE.pick = 'target'; $('panel').hidden = true; $('bPanel').classList.remove('on'); toast('Tap the thing to film', 3000); };
$('cTargetClr').onclick = () => { CINE.target = null; CINE.chaseOff = null; toast('Target cleared'); };
for (const [id, key] of [['smoothTurn', 'smoothTurn'], ['mblur', 'mblur'], ['cGuides', 'guides'], ['cSafe', 'safe']]) { $(id).checked = !!S[key]; $(id).onchange = e => { S[key] = e.target.checked; syncGuides(); saveSettings(); }; }
function syncGuides() { $('guides').hidden = !S.guides; $('safeA').hidden = !S.safe; }
syncGuides();
function cinePickTap(sx, sy) {
  if (!CINE.pick) return false;
  const { ro, rd } = screenRay(sx, sy);
  if (CINE.pick === 'focus') { S.focus = clamp(sceneRayT(ro, rd), 0.3, 40); S.focusMode = 'manual'; if (S.fstop === '0') S.fstop = '2.8'; syncUI(); saveSettings(); toast('Focus set'); }
  else { const h = pickAt(sx, sy, false); if (h && h.o) { CINE.target = h.o; CINE.chaseOff = null; toast('Target set'); } else toast('Nothing there to follow'); }
  CINE.pick = null; return true;
}

// ---- frame-by-frame video render (WebCodecs + MP4), smooth at any resolution ----
async function cineRender() {
  if (CINE.busy) return;
  const fps = +S.fps, what = S.renderWhat;
  let dur = S.dur, start = () => {};
  if (what === 'path') { if (CINE.keys.length < 2) { toast('Add at least two camera points, or render the current view'); return; } dur = pathPrep(CINE.keys).total; start = () => cinePlay(); }
  else if (what === 'shots') { if (!CINE.shots.length) { toast('Save a shot first'); return; } dur = CINE.shots.reduce((a, s) => a + pathPrep(s.keys).total, 0); start = () => playShots(CINE.shots); }
  if (typeof VideoEncoder === 'undefined' || !window.Mp4Muxer) { toast('This browser cannot render video frame by frame. Recording live instead (Chrome or Edge can render).', 4500); startRec(); return; }
  recRes = isTouch ? Math.min(+S.res, 1080) : +S.res; resize(); const W = canvas.width, H = canvas.height;
  const bitrate = Math.round(W * H * fps * 0.14);
  let cfg = null;
  for (const codec of ['avc1.640034', 'avc1.640033', 'avc1.640028', 'avc1.4d0034', 'avc1.42003e', 'vp09.00.51.08', 'vp09.00.41.08']) {
    const c = { codec, width: W, height: H, bitrate, framerate: fps, avc: codec.startsWith('avc') ? { format: 'avc' } : undefined };
    try { const r = await VideoEncoder.isConfigSupported(c); if (r.supported) { cfg = c; break; } } catch (e) { }
  }
  if (!cfg) { recRes = null; resize(); toast('This browser cannot encode video at this size. Try 1080p.', 4000); return; }
  const acfg = typeof audioCfg === 'function' ? await audioCfg() : null;
  const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: cfg.codec.startsWith('avc') ? 'avc' : 'vp9', width: W, height: H, frameRate: fps }, audio: acfg || undefined, fastStart: 'in-memory' });
  let err = null; const enc = new VideoEncoder({ output: (ch, meta) => muxer.addVideoChunk(ch, meta), error: e => { err = e; } });
  enc.configure(cfg);
  CINE.busy = true; CINE.cancel = false; select(null); hover = null; const pickWas = CINE.pick; CINE.pick = null;
  $('rend').hidden = false; $('rendMsg').textContent = `Rendering ${W}×${H} at ${fps} fps…`; $('rendBar').style.width = '0%';
  const N = Math.max(1, Math.ceil(dur * fps)), dt = 1 / fps, t0 = performance.now();
  start();
  try {
    for (let i = 0; i < N && !CINE.cancel && !err; i++) {
      tSim += dt; update(dt, tSim); render(tSim);
      REND.i = i; REND.n = N; REND.fps = fps;
      const vf = new VideoFrame(typeof frameSource === 'function' ? frameSource() : canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      enc.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close();
      while (enc.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 4));
      if (i % 2 === 0) { const el = (performance.now() - t0) / 1000, left = el / (i + 1) * (N - i - 1);
        $('rendBar').style.width = (100 * (i + 1) / N).toFixed(1) + '%'; $('rendMsg').textContent = `Rendering frame ${i + 1} of ${N} · about ${Math.ceil(left)}s left`; await new Promise(r => setTimeout(r, 0)); }
    }
    await enc.flush(); enc.close();
    if (err) throw err;
    if (acfg && !CINE.cancel) await audioTrack(muxer, N / fps);
    if (!CINE.cancel) { muxer.finalize(); const tag = what === 'shots' ? 'shots' : what === 'path' ? 'path' : 'view';
      saveFile(new Blob([muxer.target.buffer], { type: 'video/mp4' }), `leos-house-${tag}-${S.aspect.replace(':', 'x')}-${S.res}p${fps}.mp4`); }
    else toast('Render stopped');
  } catch (e) { console.error(e); toast('The render failed: ' + (e.message || e)); try { enc.close(); } catch (_) { } }
  cineStop(); CINE.busy = false; CINE.pick = pickWas; recRes = null; resize(); $('rend').hidden = true; last = performance.now();
}
$('rendStop').onclick = () => { CINE.cancel = true; };
renderKeys();
Object.assign(window.__room, { CINE, cineRender, cinePlay, quickMove });
