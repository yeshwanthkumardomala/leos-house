// ---------- Teo: Leo's young golden retriever — follows, sits, fetches, chews, gets petted, splashes and shakes ----------
const TEO_MESH = (() => {
  const GOLD = [0.80, 0.53, 0.24], GOLD_D = [0.66, 0.41, 0.17], CREAM = [0.95, 0.86, 0.67], NOSE = [0.07, 0.05, 0.04], RED = [0.72, 0.1, 0.08], CHARM = [0.95, 0.75, 0.25];
  const mk = f => { const g = new GB(); f(g); return buildMesh(gl, g); };
  const body = mk(g => { g.ell(0, 0, 0, 0.135, 0.13, 0.3, GOLD, M.WOOL, 14); g.ell(0, -0.03, -0.2, 0.11, 0.12, 0.11, CREAM, M.WOOL, 12);  // body + cream chest
    g.ell(0, 0.02, 0.24, 0.12, 0.12, 0.1, GOLD_D, M.WOOL, 12); g.ell(0, -0.08, 0.02, 0.1, 0.06, 0.2, CREAM, M.WOOL, 10); });
  const head = mk(g => { g.ell(0, 0.06, -0.05, 0.1, 0.1, 0.11, GOLD, M.WOOL, 14); g.ell(0, 0.02, -0.15, 0.055, 0.05, 0.075, CREAM, M.WOOL, 12);     // skull, muzzle
    g.ell(0, 0.045, -0.222, 0.022, 0.018, 0.016, NOSE, M.PAINT, 8); g.ell(0, -0.01, -0.17, 0.03, 0.012, 0.04, [0.55, 0.25, 0.22], M.PAINT, 8);                       // nose, mouth
    for (const s of [-1, 1]) { g.ell(s * 0.045, 0.09, -0.135, 0.014, 0.015, 0.008, NOSE, M.PAINT, 8); g.ell(s * 0.045, 0.094, -0.14, 0.004, 0.004, 0.003, [0.9, 0.9, 0.9], M.PAINT, 6); // eyes + shine
      g.ell(s * 0.098, 0.02, -0.02, 0.028, 0.085, 0.055, GOLD_D, M.WOOL, 10, { rz: s * 0.25 }); }                                                         // floppy ears
    g.cyl(0, -0.1, 0.03, 0.085, 0.035, 16, RED, M.LEATHER, { caps: false }); g.ell(0, -0.12, -0.075, 0.018, 0.022, 0.006, CHARM, M.METAL, 8); });                   // red collar + gold paw charm
  const leg = mk(g => { g.cyl(0, -0.26, 0, 0.035, 0.26, 10, GOLD, M.WOOL, { r2: 0.048 }); g.ell(0, -0.27, -0.025, 0.042, 0.03, 0.055, CREAM, M.WOOL, 10); });
  const tail = mk(g => { for (let i = 0; i < 6; i++) { const t = i / 5; g.ell(0, t * 0.08, t * 0.26, 0.04 - t * 0.012, 0.045 - t * 0.01, 0.06, i > 3 ? CREAM : GOLD, M.WOOL, 8); } });
  return { body, head, leg, tail };
})();
const TEO = { p: [1.5, 0, 3], yaw: 0, v: [0, 0], spd: 0, ph: 0, st: 'follow', t: 0, idle: 0, carry: null, target: null, wet: 0, mood: 0.5, stay: false, headY: 0, headX: 0, tilt: 0, trick: null, trickT: 0, bark: 0, trail: [], chew: 0, seenThrow: 0, lastP: null, inited: false, giveUp: 0 };
const TEO_R = 0.22;
function teoGround(x, z, y) { return groundAt(x, z, y + 0.45); }
function teoInit() { const b = byName.dogbed; const p = b ? [b.body.position.x + 0.9, 0, b.body.position.z] : [PL.p[0] + 1, 0, PL.p[2] + 1]; TEO.p = [p[0], teoGround(p[0], p[2], PL.p[1] + 0.3), p[2]]; TEO.inited = true; }
// Leo's footsteps become Teo's path (through doors, round furniture, up stairs)
function teoTrail() { const tr = TEO.trail, l = tr[tr.length - 1]; if (!l || Math.hypot(PL.p[0] - l[0], PL.p[2] - l[2]) > 0.35 || Math.abs(PL.p[1] - l[1]) > 0.3) { if (l && Math.hypot(PL.p[0] - l[0], PL.p[2] - l[2]) > 6) tr.length = 0; tr.push(PL.p.slice()); if (tr.length > 80) tr.shift(); } }
function teoMoveTo(dt, tgt, speed) { const dx = tgt[0] - TEO.p[0], dz = tgt[2] - TEO.p[2], d = Math.hypot(dx, dz); if (d < 0.05) { TEO.spd *= 0.8; return d; }
  const want = Math.min(speed, d * 3), acc = 1 - Math.exp(-dt * 6); TEO.spd += (want - TEO.spd) * acc; const st = Math.min(TEO.spd * dt, d);
  const np = [TEO.p[0] + dx / d * st, TEO.p[1], TEO.p[2] + dz / d * st]; const save = PL.r; PL.r = TEO_R; pushOut(np); PL.r = save;
  const g = teoGround(np[0], np[2], TEO.p[1]); if (g - TEO.p[1] < 0.45) { TEO.p[0] = np[0]; TEO.p[2] = np[2]; TEO.p[1] += (g - TEO.p[1]) * Math.min(1, dt * 14); } else TEO.stuck = (TEO.stuck || 0) + dt;
  let dy = Math.atan2(dx, -dz) - TEO.yaw; while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU; TEO.yaw += dy * Math.min(1, dt * 8); TEO.ph += st / 0.32 * PI; return d; }
function teoFace(dt, p) { let dy = Math.atan2(p[0] - TEO.p[0], -(p[2] - TEO.p[2])) - TEO.yaw; while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU; TEO.yaw += dy * Math.min(1, dt * 3); }
function teoSet(st, msg) { if (TEO.st === st) return; TEO.st = st; TEO.t = 0; if (msg) toast(msg, 1100); }
// ---- sounds ----
function teoBark(n = 2, v = 1) { const ctx = AUD.ctx; if (!ctx || !S.sound) return; const d = Math.hypot(TEO.p[0] - cam.pos[0], TEO.p[2] - cam.pos[2]), vol = 0.09 * v * clamp(1 - d / 30, 0.1, 1);
  for (let i = 0; i < n; i++) { const t = ctx.currentTime + i * 0.22, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(330, t + 0.12);
    f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(f); f.connect(g); g.connect(AUD.master); o.start(t); o.stop(t + 0.16); } }
function teoWhine() { if (AUD.ctx && S.sound) chirp(950, 620, 0.45, 0.03); }
function teoPant(dt) { if (!AUD.ctx || !S.sound || TEO.spd < 2 && TEO.st !== 'shake') return; if ((TEO.pantT = (TEO.pantT || 0) - dt) < 0) { TEO.pantT = 0.28; chirp(1500, 1200, 0.07, 0.008); } }
// ---- brain ----
const TEO_FETCHABLE = o => o && o.small && !o.hidden && o.body.mass <= 1.5 && o.body.type === Body.DYNAMIC && !o.paper;
function teoTick(dt) {
  if (!TEO.inited) teoInit(); TEO.t += dt; TEO.bark -= dt; if (camMode === 'walk' && !AD.fly) teoTrail();
  const P = PL.p, dL = Math.hypot(P[0] - TEO.p[0], P[2] - TEO.p[2]), leoMoving = TP.spd > 0.3 || Math.hypot(MOVE.vx, MOVE.vz) > 0.3 || TRAVEL.fn;
  if (Math.abs(P[1] - TEO.p[1]) > 2.6 && dL < 3 && !TRAVEL.fn) { /* Leo is on another floor right above/below: keep following the trail */ }
  if (dL > 40 || TEO.stuck > 3) { const back = TEO.trail[Math.max(0, TEO.trail.length - 5)] || P; TEO.p = [back[0], teoGround(back[0], back[2], back[1] + 0.3), back[2]]; TEO.stuck = 0; }
  // a thrown ball or toy: watch it land, then fetch
  if (!TEO.carry && TEO.st !== 'fetch' && !TEO.stay) for (const [o, t] of CATCH.thrown) { if (t > TEO.seenThrow && performance.now() - t > 500 && TEO_FETCHABLE(o) && o.body.velocity.length() < 0.6 && !(grab && grab.o === o)) { TEO.seenThrow = t; TEO.target = o; TEO.giveUp = 0; teoSet('fetch'); if (TEO.bark < 0) { teoBark(1); TEO.bark = 2; } break; } }
  const wetNow = (() => { const s = typeof streamNear === 'function' ? streamNear(TEO.p[0], TEO.p[2]) : null; return !!(s && s.d < STREAM.w * 0.5); })();
  if (wetNow) { TEO.wet = 1; if (TEO.spd > 0.5 && Math.random() < dt * 4) splash(TEO.p[0], TEO.p[2]); }
  switch (TEO.st) {
    case 'fetch': { const o = TEO.target; if (!TEO_FETCHABLE(o) || (TEO.giveUp += dt) > 18 || (grab && grab.o === o)) { teoSet('follow'); break; } const q = o.body.position;
      if (Math.abs(q.y - TEO.p[1]) > 1.6) { teoSet('follow'); teoWhine(); break; }
      const d = teoMoveTo(dt, [q.x, q.y, q.z], 4.6); if (d < 0.38) { TEO.carry = o; TEO.carryMask = o.body.collisionFilterMask; o.body.collisionFilterMask = 0; o.body.velocity.set(0, 0, 0); teoSet('return'); } break; }
    case 'return': { const tgt = vadd(P, [Math.sin(cam.yaw) * 0.9, 0, -Math.cos(cam.yaw) * 0.9]); const d = teoMoveTo(dt, tgt, 4); if (d < 0.35 || (dL < 1.1)) { teoDrop(); TEO.mood = 1; teoSet('sit'); teoBark(2, 0.8); } break; }
    case 'chew': { teoFace(dt, P); if (TEO.t > 8) { if (TEO.carry) teoDrop(); teoSet('follow'); } break; }
    case 'shake': { if (TEO.t > 1.3) { teoSet('follow'); TEO.wet = 0; } break; }
    case 'trick': { teoFace(dt, P); if (TEO.t > 2.2) { TEO.trick = null; teoSet('sit'); } break; }
    case 'sleep': { if (leoMoving && dL > 2 || (S.time > 6 && S.time < 20)) { teoSet('follow'); teoBark(1, 0.5); } break; }
    default: { // follow / sit / lie / sniff / wait
      if (TEO.wet && !wetNow && TEO.st !== 'shake') { teoSet('shake'); sndHit(2, 'soft', 'teoShake'); for (let i = 0; i < 3; i++) puff([TEO.p[0], TEO.p[1] + 0.4, TEO.p[2]], 8, 0.6); break; }
      const night = S.time > 20.5 || S.time < 5.5, bed = byName.dogbed; if (night && !leoMoving && dL < 14 && bed && TEO.idle > 15 && Math.abs(bed.body.position.y - TEO.p[1]) < 1) { const bp = bed.body.position; if (teoMoveTo(dt, [bp.x, bp.y, bp.z], 1.4) < 0.3) teoSet('sleep', '🐕 Teo curled up in his bed'); break; }
      if (TEO.stay) { TEO.spd *= 0.85; teoFace(dt, P); if (TEO.st !== 'sit' && TEO.st !== 'lie') teoSet('sit'); TEO.idle += dt; if (TEO.idle > 14) teoSet('lie'); break; }
      // follow Leo's trail, keeping ~1.4 m behind
      if (dL > 1.7 || leoMoving && dL > 1.2) { TEO.idle = 0; let tgt = P; const tr = TEO.trail; for (let i = tr.length - 1; i >= 0; i--) { const q = tr[i]; if (Math.hypot(q[0] - P[0], q[2] - P[2]) > 1.3) { tgt = q; break; } }
        // walk to the nearest trail point first if far from it
        let near = tgt; for (let i = 0; i < tr.length; i++) { const q = tr[i]; if (Math.hypot(q[0] - TEO.p[0], q[2] - TEO.p[2]) < 0.9) { near = tr[Math.min(tr.length - 1, i + 2)]; } }
        if (Math.hypot(tgt[0] - TEO.p[0], tgt[2] - TEO.p[2]) < 4 || Math.abs(tgt[1] - TEO.p[1]) < 0.3) near = tgt;
        const sp = dL > 8 ? 4.8 : dL > 3.5 ? 3.2 : 1.6; teoMoveTo(dt, near, sp); if (TEO.st !== 'follow') teoSet('follow'); }
      else { TEO.spd *= Math.exp(-dt * 6); TEO.idle += dt; teoFace(dt, P);
        if (TEO.st === 'follow' && TEO.idle > 1.2) teoSet('sit'); else if (TEO.st === 'sit' && TEO.idle > 14) teoSet('lie');
        if (TEO.st === 'sit' && TEO.idle > 5 && Math.random() < dt * 0.08) { TEO.sniffAt = vadd(TEO.p, [Math.random() * 3 - 1.5, 0, Math.random() * 3 - 1.5]); teoSet('sniff'); }
        if (TEO.st === 'sniff') { if (teoMoveTo(dt, TEO.sniffAt, 1.0) < 0.2 && TEO.t > 3) teoSet('sit'); if (TEO.t > 6) teoSet('sit'); } } } }
  if (TEO.carry) { const m = teoMouth(); TEO.carry.body.position.set(m[0], m[1], m[2]); TEO.carry.body.velocity.set(0, 0, 0); TEO.carry.body.angularVelocity.set(0, 0, 0); }
  TEO.mood = Math.max(0.35, TEO.mood - dt * 0.03); teoPant(dt); teoPush(dt);
  // head: look at Leo, tilt now and then; Leo's emotes get reactions
  const hp = vsub(vadd(P, [0, 1.2, 0]), vadd(TEO.p, [0, 0.5, 0])); let hy = Math.atan2(hp[0], -hp[2]) - TEO.yaw; while (hy > PI) hy -= TAU; while (hy < -PI) hy += TAU;
  TEO.headY += (clamp(TEO.st === 'fetch' || TEO.st === 'return' ? 0 : hy, -0.8, 0.8) - TEO.headY) * Math.min(1, dt * 5);
  const tiltT = EMO.k === 'wave' || EMO.k === 'think' || (TEO.st === 'sit' && Math.sin(TEO.t * 0.7) > 0.93) ? 0.35 : 0; TEO.tilt += (tiltT - TEO.tilt) * Math.min(1, dt * 4);
  if (EMO.k === 'cheer' && EMO.t < 0.1 && dL < 6) { TEO.mood = 1; TEO.hop = 1.6; teoBark(3, 0.8); } if (EMO.k === 'laugh' && EMO.t < 0.1 && dL < 6) teoBark(1, 0.6);
  if (EMO.k === 'sit' && dL < 3 && TEO.st !== 'lie') teoSet('lie'); TEO.hop = Math.max(0, (TEO.hop || 0) - dt);
}
function teoMouth() { const fw = [Math.sin(TEO.yaw), 0, -Math.cos(TEO.yaw)]; const low = TEO.st === 'chew' ? -0.18 : 0; return vadd(TEO.p, vadd(vsc(fw, 0.5), [0, 0.5 + low, 0])); }
function teoDrop() { const o = TEO.carry; if (!o) return; o.body.collisionFilterMask = TEO.carryMask || 127; const m = teoMouth(); o.body.position.set(m[0], m[1], m[2]); o.body.velocity.set(0, -0.5, 0); o.body.wakeUp(); TEO.carry = null; }
function teoPush(dt) { if (TEO.spd < 0.6) return; for (const o of objs) { const b = o.body; if (b.type !== Body.DYNAMIC || o.hidden || !o.small || b.mass > 3 || o === TEO.carry || (grab && grab.o === o)) continue; const p = b.position, dx = p.x - TEO.p[0], dz = p.z - TEO.p[2], d = Math.hypot(dx, dz);
  if (d > 0.42 || p.y > TEO.p[1] + 0.6 || p.y < TEO.p[1] - 0.1) continue; b.wakeUp(); b.velocity.x += dx / (d || 1) * TEO.spd * 0.5; b.velocity.z += dz / (d || 1) * TEO.spd * 0.5; } }
// ---- interactions: call, stay, pet, treats ----
function teoCall() { TEO.stay = false; if (TEO.st === 'sleep' || TEO.st === 'lie' || TEO.st === 'sit') teoSet('follow'); TEO.mood = 1; teoBark(2, 0.7); toast('🐕 "Teo, come!"', 900); }
function teoStay() { TEO.stay = !TEO.stay; toast(TEO.stay ? '🐕 "Stay, Teo." He sits and waits.' : '🐕 "Okay, come on!"', 1300); if (!TEO.stay) teoCall(); }
const FOOD = /laddoo|idli|bone/;
function teoPet() { const food = grab && grab.carry && FOOD.test(grab.o.name) ? grab.o : null;
  if (food) { grabEnd(); if (food.name === 'bone') { TEO.carry = food; TEO.carryMask = food.body.collisionFilterMask; food.body.collisionFilterMask = 0; teoSet('chew', '🦴 Teo happily chews his bone'); }
    else { food.hidden = true; food.eaten = true; TEO.trick = ['sit', 'paw', 'roll'][Math.floor(Math.random() * 3)]; teoSet('trick', { sit: '🐕 Teo sits nicely for the treat', paw: '🐾 Teo gives you his paw', roll: '🐕 Teo rolls over!' }[TEO.trick]); }
    TEO.mood = 1; teoBark(1, 0.6); return; }
  TEO.mood = 1; TEO.petT = 2; teoWhine(); toast('🐕 Teo leans in and wags', 1000); if (TEO.st === 'sleep') teoSet('lie'); }
RESET_HOOKS.push(() => { for (const o of objs) if (o.eaten) { o.eaten = false; o.hidden = false; } if (TEO.carry) teoDrop(); });
function teoScreen() { const m = VIEW.vp, p = vadd(TEO.p, [0, 0.4, 0]), w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0) return null; const r = canvas.getBoundingClientRect();
  return [r.left + ((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * r.width, r.top + (1 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5 + 0.5)) * r.height]; }
canvas.addEventListener('pointerdown', e => { if (e.button !== 0 || camMode !== 'walk') return; const s = teoScreen(); if (!s) return; const near = Math.hypot(PL.p[0] - TEO.p[0], PL.p[2] - TEO.p[2]) < 2.4;
  const cx = isTouch ? innerWidth / 2 : e.clientX, cy = isTouch ? innerHeight / 2 : e.clientY; if (near && Math.hypot(s[0] - cx, s[1] - cy) < 70) { e.stopImmediatePropagation(); teoPet(); } }, true);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || camMode !== 'walk' || e.repeat) return; if (e.key === 'q') teoCall(); else if (e.key === 'Q') teoStay(); });
// ---- drawing ----
const TM = { root: null };
function teoDraw(prog, shadow) { if (!TEO.inited) return; if (Math.hypot(TEO.p[0] - cam.pos[0], TEO.p[2] - cam.pos[2]) > (shadow ? 16 : 70)) return;
  const st = TEO.st, t = performance.now() / 1000, sp = TEO.spd, run = sp > 3, a = clamp(sp / 2.2, 0, 1.2), ph = TEO.ph;
  let by = 0.42 + Math.abs(Math.sin(ph)) * 0.025 * a + (TEO.hop ? Math.abs(Math.sin(t * 9)) * 0.25 : 0), bp = 0, br = 0; const legs = [0, 0, 0, 0]; let hx = TEO.headX, tailY = 0, tailX = 0.5;
  // gait: diagonal pairs when walking/trotting, front-then-back bounds when running
  if (sp > 0.1) { if (run) { const f = Math.sin(ph), b = Math.sin(ph + 1.6); legs[0] = legs[1] = f * 0.8; legs[2] = legs[3] = b * 0.8; bp = Math.sin(ph) * 0.08; } else { const s1 = Math.sin(ph) * 0.5 * a, s2 = -s1; legs[0] = s1; legs[3] = s1; legs[1] = s2; legs[2] = s2; } }
  const wag = (TEO.mood > 0.7 || TEO.petT > 0 ? 15 : 6), wagA = TEO.mood > 0.7 ? 0.6 : 0.3; tailY = Math.sin(t * wag) * wagA; TEO.petT = Math.max(0, (TEO.petT || 0) - 1 / 60);
  if (st === 'sit' || st === 'trick' && TEO.trick !== 'roll') { bp = 0.5; by = 0.34; legs[2] = legs[3] = 1.45; legs[0] = legs[1] = -0.5; tailX = -0.15; if (TEO.trick === 'paw') legs[1] = 0.9 + Math.sin(t * 6) * 0.15; }
  if (st === 'lie' || st === 'sleep' || st === 'chew') { by = 0.17; legs[0] = legs[1] = 1.4; legs[2] = legs[3] = 1.35; tailX = -0.1; if (st === 'sleep') { hx = 0.5; br = 0.35; tailY = 0.6; } if (st === 'chew') hx = 0.45 + Math.sin(t * 9) * 0.06; }
  if (st === 'sniff' || st === 'fetch' && sp < 0.6) hx = 0.6 + Math.sin(t * 11) * 0.04;
  if (st === 'shake') br = Math.sin(t * 34) * 0.35;
  if (st === 'trick' && TEO.trick === 'roll') { by = 0.2; br = Math.min(PI, TEO.t * 2.4) * (TEO.t < 1.6 ? 1 : Math.max(0, (2.2 - TEO.t) / 0.6)); legs[0] = legs[1] = legs[2] = legs[3] = 0.8; }
  const root = lmat([TEO.p[0], TEO.p[1] + by, TEO.p[2]], -TEO.yaw, bp, br);
  drawMesh(prog, TEO_MESH.body, root);
  drawMesh(prog, TEO_MESH.head, lmul(root, lmat([0, 0.12, -0.3], TEO.headY, -hx, TEO.tilt)));
  const LP = [[-0.075, -0.02, -0.19], [0.075, -0.02, -0.19], [-0.075, -0.02, 0.2], [0.075, -0.02, 0.2]];
  for (let i = 0; i < 4; i++) drawMesh(prog, TEO_MESH.leg, lmul(root, lmat(LP[i], 0, legs[i], 0)));
  drawMesh(prog, TEO_MESH.tail, lmul(root, lmat([0, 0.06, 0.28], tailY, -tailX, 0)));
}
EXTRA_DRAW.push(teoDraw);
// ---- director, episodes, phone and menu ----
{ const ap = adPick; adPick = () => { const d = Math.hypot(PL.p[0] - TEO.p[0], PL.p[2] - TEO.p[2]); if (d < 6 && Math.random() < 0.4) return Math.random() < 0.6 ? 'two' : 'teo'; return ap(); }; }
{ const ap = adPost; adPost = dt => { ap(dt); if (!AD.on || (AD.shot !== 'two' && AD.shot !== 'teo') || camMode !== 'walk') return;
  const mid = AD.shot === 'two' ? vadd(vsc(vadd(PL.p, TEO.p), 0.5), [0, 0.7, 0]) : vadd(TEO.p, [0, 0.45, 0]), ax = vsub(PL.p, TEO.p), L = Math.hypot(ax[0], ax[2]) || 1, side = [-ax[2] / L * AD.side, 0, ax[0] / L * AD.side];
  let want = AD.shot === 'two' ? vadd(mid, vadd(vsc(side, 2.6 + L * 0.6), [0, 0.2, 0])) : vadd(mid, vadd(vsc(side, 1.2), [0, -0.15, 0])); want = adClamp(mid, want);
  AD.pos = AD.t < 0.05 || !AD.pos2 ? want : vadd(AD.pos2, vsc(vsub(want, AD.pos2), Math.min(1, dt * 3))); AD.pos2 = AD.pos; const d = vnorm(vsub(mid, AD.pos)); cam.pos = AD.pos.slice(); cam.yaw = Math.atan2(d[0], -d[2]); cam.pitch = Math.asin(clamp(d[1], -1, 1)); cam.fov = (AD.shot === 'teo' ? 42 : 55) * DEG; }; }
AD_NAME.two = '🐕 Leo and Teo'; AD_NAME.teo = '🐾 Teo close-up';
EPISODES.push({ name: 'Fetch in the courtyard', time: 10.5, weather: 'clear', season: 'monsoon', place: 'courtyard', shot: 'two' }, { name: "Teo's nap", time: 14.5, weather: 'haze', season: 'monsoon', place: 'courtyard', shot: 'teo' }, { name: 'Evening walk to the banyan', time: 17.6, weather: 'clear', season: 'harvest', place: 'o_banyan', shot: 'two' });
{ const drop = $('menuDrop'); if (drop) { const row = document.createElement('div'); row.style.cssText = 'grid-column:1/-1;display:flex;gap:4px;flex-wrap:wrap;align-items:center;color:#fff;font:600 12px system-ui;padding:2px';
  row.innerHTML = '<span style="width:100%">Teo (Q call · Shift+Q stay · click him to pet or give a treat)</span>';
  for (const [t, f] of [['🐕 Call', teoCall], ['✋ Stay / follow', teoStay], ['🤲 Pet / treat', () => { if (Math.hypot(PL.p[0] - TEO.p[0], PL.p[2] - TEO.p[2]) < 2.6) teoPet(); else toast('Get closer to Teo first', 1000); }]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.flex = '1'; b.onclick = f; row.appendChild(b); }
  drop.appendChild(row); } }
if (typeof TC !== 'undefined' && TC.on && $('tcTop')) { const b = document.createElement('button'); b.id = 'tcTeo'; b.className = 'b sm'; b.type = 'button'; b.setAttribute('aria-label', 'Teo'); b.textContent = '🐕';
  b.onclick = () => { const sh = $('tcSheet'); sh.innerHTML = ''; sh.hidden = false; for (const [t, f] of [['🐕 Call Teo', teoCall], ['✋ Stay / follow', teoStay], ['🤲 Pet / treat', () => { if (Math.hypot(PL.p[0] - TEO.p[0], PL.p[2] - TEO.p[2]) < 2.6) teoPet(); else toast('Get closer to Teo first', 1000); }]]) { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.className = 'full'; x.onclick = () => { f(); sh.hidden = true; }; sh.appendChild(x); } };
  $('tcTop').appendChild(b); }
{ const cf = ctxFind; ctxFind = () => { if (camMode === 'walk' && Math.hypot(PL.p[0] - TEO.p[0], PL.p[2] - TEO.p[2]) < 1.8 && !CATCH.cand) { const s = teoScreen(); if (s && Math.hypot(s[0] - innerWidth / 2, s[1] - innerHeight / 2) < 120) return { label: grab && grab.carry && FOOD.test(grab.o.name) ? '🦴 Give Teo the ' + grab.o.label.toLowerCase() : '🤲 Pet Teo', act: teoPet }; } return cf(); }; }
window.__TEO = { TEO, teoCall, teoStay, teoPet, teoInit };
