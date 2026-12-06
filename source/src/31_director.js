// ---------- Auto director: the camera cuts between shots of Leo by itself (I key, Menu, ?director=1) ----------
// While it runs you still walk with WASD / the stick; the director only moves the camera you see.
const AD = { on: false, shot: null, t: 0, dur: 6, ctrl: null, pos: null, look: null, lastTravel: null, lastIn: null, forced: null, n: 0, orbit: 0 };
const AD_SHOTS = { 1: 'drone', 2: 'track', 3: 'low', 4: 'wide', 5: 'ots', 6: 'face' };
const AD_NAME = { drone: '🚁 Drone', track: '🎥 Tracking', low: '⬆ Low hero', wide: '🪟 Wide', ots: '👤 Over the shoulder', face: '🙂 Close-up', establish: '🏞 Establishing' };
const AD_RES = new CANNON.RaycastResult();
function adIndoor() { return Math.max(Math.abs(PL.p[0]), Math.abs(PL.p[2])) < 9.3 || ceilingAt([PL.p[0], PL.p[1] + 0.2, PL.p[2]]) < PL.p[1] + 4; }
function adClamp(from, to) { // pull the camera toward Leo if a wall, roof or the ground is in the way
  const d = vsub(to, from); let L = vlen(d); if (L < 0.01) return to; const dir = vsc(d, 1 / L); AD_RES.reset();
  world.raycastClosest(new Vec3(...from), new Vec3(...vadd(from, vsc(dir, L + 0.2))), { skipBackfaces: false, collisionFilterMask: G.STATIC | G.FURN | G.DOOR }, AD_RES);
  if (AD_RES.hasHit) L = Math.max(0.4, AD_RES.distance - 0.2); let p = vadd(from, vsc(dir, L));
  const g = TH(p[0], p[2]) + 0.25; if (p[1] < g) p[1] = g; const top = ceilingAt([from[0], from[1] - 1, from[2]]) - 0.15; if (p[1] > top) p[1] = top; return p; }
function adPick() {
  const inside = adIndoor(), f = TRAVEL.fn, pool = inside ? ['ots', 'track', 'low', 'wide', 'face'] : ['drone', 'track', 'low', 'ots', 'establish', 'wide'];
  if (f === bikeRide || f === zipUpdate) return AD.shot === 'track' ? 'drone' : 'track';
  if (f === rootSwing) return AD.shot === 'low' ? 'wide' : 'low'; if (f === benchRest) return AD.shot === 'wide' ? 'face' : 'wide';
  let s; do s = pool[Math.floor(Math.random() * pool.length)]; while (s === AD.shot && pool.length > 1); return s; }
function adCut(shot) { AD.shot = shot || adPick(); AD.t = 0; AD.dur = 4.5 + Math.random() * 3.5; AD.pos = null; AD.n++; AD.orbit = Math.random() * TAU; AD.side = Math.random() < 0.5 ? -1 : 1;
  if (AD.shot === 'establish') { const keys = OUTS.filter(k => SHOTS[k]); let best = null, bd = 1e9; for (const k of keys) { const v = SHOTS[k].v(); const d = Math.hypot(v.pos[0] - PL.p[0], v.pos[2] - PL.p[2]); if (d > 6 && d < bd) { bd = d; best = v; } } AD.est = best; if (!best) AD.shot = 'drone'; }
  if (AD.shot === 'wide') { let best = null, bl = 0; const c = vadd(PL.p, [0, 1.2, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, to = vadd(c, [Math.sin(a) * 9, 0.9, -Math.cos(a) * 9]); const p = adClamp(c, to), l = vlen(vsub(p, c)); if (l > bl) { bl = l; best = p; } } AD.wideP = best ? vadd(c, vsc(vsub(best, c), 0.88)) : null; }
  if (!AD.quiet) toast(AD_NAME[AD.shot] || AD.shot, 700); }
function adPre() { if (!AD.on || !AD.ctrl) return; cam.yaw = AD.ctrl.yaw; cam.pitch = AD.ctrl.pitch; cam.fov = AD.ctrl.fov; } // controls keep using your own look direction
function adPost(dt) {
  if (!AD.on || camMode !== 'walk' || CINE.busy && !AD.render || cam.anim) return;
  AD.ctrl = { yaw: cam.yaw, pitch: cam.pitch, fov: cam.fov };
  const inside = adIndoor(); AD.t += dt;
  const busyHands = TC.pourHold || HOLD.touchTilt || keys.has('r');           // don't cut in the middle of a pour
  if (!AD.forced && ((AD.t > AD.dur && !busyHands) || TRAVEL.fn !== AD.lastTravel || inside !== AD.lastIn)) adCut();
  AD.lastTravel = TRAVEL.fn; AD.lastIn = inside;
  const by = TP.bodyYaw, fw = [Math.sin(by), 0, -Math.cos(by)], rt = [Math.cos(by), 0, Math.sin(by)], hang = TRAVEL.fn === zipUpdate || TRAVEL.fn === rootSwing;
  const base = hang ? vadd(TP.eye, [0, -1.5, 0]) : PL.p, head = vadd(base, [0, PL.h < 1.5 ? 0.9 : 1.32, 0]), chest = vadd(base, [0, 1.0, 0]);
  let want, look = head, fov = 55, k = 4;
  switch (AD.shot) {
    case 'drone': AD.orbit += dt * 0.12; want = vadd(chest, [Math.sin(AD.orbit) * 9, 7.5, -Math.cos(AD.orbit) * 9]); fov = 50; k = 2; break;
    case 'track': want = vadd(vadd(chest, vsc(rt, 3.0 * AD.side)), vsc(fw, 0.6)); want[1] = head[1] + 0.05; fov = 45; k = 5; break;
    case 'low': want = vadd(vadd(base, vsc(fw, 2.4)), vsc(rt, 0.6 * AD.side)); want[1] = base[1] + 0.35; look = vadd(head, [0, 0.3, 0]); fov = 62; k = 4; break;
    case 'wide': want = AD.wideP || vadd(chest, vsc(fw, -4)); fov = 66; k = 1.5; break;
    case 'ots': want = vadd(vadd(head, vsc(fw, -2.0)), vadd(vsc(rt, 0.45), [0, 0.25, 0])); look = vadd(head, vsc(fw, 6)); fov = 58; k = 6; break;
    case 'face': want = vadd(head, vadd(vsc(fw, 1.15), vsc(rt, 0.25 * AD.side))); want[1] -= 0.05; fov = 40; k = 5; break;
    case 'establish': if (AD.est) { const d = vsc(vnorm(vsub(chest, AD.est.pos)), AD.t * 0.25); want = vadd(AD.est.pos, d); look = chest; fov = 60; k = 99; } break;
  }
  if (!want) want = vadd(head, vsc(fw, -2.5));
  if (AD.shot !== 'establish') want = adClamp(chest, want);
  AD.pos = !AD.pos ? want : vadd(AD.pos, vsc(vsub(want, AD.pos), Math.min(1, dt * k)));
  AD.look = !AD.look || AD.t < 0.05 ? look : vadd(AD.look, vsc(vsub(look, AD.look), Math.min(1, dt * 6)));
  const d = vnorm(vsub(AD.look, AD.pos)); cam.pos = AD.pos.slice(); cam.yaw = Math.atan2(d[0], -d[2]); cam.pitch = Math.asin(clamp(d[1], -1, 1)); cam.fov = fov * DEG;
}
function adSet(on, shot) { if (on && camMode !== 'walk') setCamMode('walk'); AD.on = on; AD.forced = shot || null; AD.ctrl = on ? { yaw: cam.yaw, pitch: cam.pitch, fov: cam.fov } : AD.ctrl;
  if (on) { TP.seen = true; adCut(shot); } else if (AD.ctrl) { cam.yaw = AD.ctrl.yaw; cam.pitch = AD.ctrl.pitch; cam.fov = AD.ctrl.fov; }
  const b = $('bAD'); if (b) b.classList.toggle('on', on); toast(on ? '🎬 Auto director on · 1–6 pick a shot · I to stop' : 'Auto director off', 1600); }
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return; const k = e.key.toLowerCase();
  if (k === 'i' && !e.repeat) adSet(!AD.on);
  else if (AD.on && AD_SHOTS[k]) { e.stopImmediatePropagation(); AD.forced = AD_SHOTS[k]; adCut(AD_SHOTS[k]); }
  else if (AD.on && k === '0') { AD.forced = null; adCut(); toast('Auto cuts', 800); } }, true);
{ const drop = $('menuDrop'); if (drop) { const b = document.createElement('button'); b.id = 'bAD'; b.type = 'button'; b.innerHTML = '<span class="tx">🎬 Auto director (I)</span><span class="ic">🎬</span>'; b.onclick = () => adSet(!AD.on); drop.appendChild(b); } }
// ---------- link options: ?director=1&hud=0&time=17.5&cam=2&style=arcane&dayspeed=2&weather=rain&season=winter&autostart=1 ----------
const QP = new URLSearchParams(location.search), DAY = { speed: +QP.get('dayspeed') || 0, acc: 0 };
{ const st = document.createElement('style'); st.textContent = 'body.nohud #app > *:not(#stage):not(#load) { visibility: hidden !important; } body.nohud #tc, body.nohud #chores, body.nohud #carryBar { display: none !important; }'; document.head.appendChild(st); }
function setTime(t) { S.time = ((t % 24) + 24) % 24; const T = $('time'); if (T) { T.value = S.time; T.dispatchEvent(new Event('input')); } }
function dayTick(dt) { if (!DAY.speed || CINE.busy && !AD.render) return; DAY.acc += dt; S.time = (S.time + dt * DAY.speed / 60) % 24; if (DAY.acc > 0.4) { DAY.acc = 0; setTime(S.time); } }
__READY.push(() => {
  if (QP.has('style') && STYLES[QP.get('style')]) setStyle(QP.get('style'), true);
  if (QP.has('time')) setTime(+QP.get('time')); if (QP.has('weather')) setSel('weather', QP.get('weather')); if (QP.has('season')) setSel('season', QP.get('season'));
  if (QP.get('hud') === '0') document.body.classList.add('nohud');
  const go = () => { if (QP.get('director') === '1' || QP.has('cam')) setTimeout(() => adSet(true, AD_SHOTS[QP.get('cam')] || null), 400); };
  if (QP.get('autostart') === '1') setTimeout(() => { $('enter').click(); go(); }, 60); else $('enter').addEventListener('click', go, { once: true });
});
window.__AD = { AD, adSet, adCut, setTime, DAY };
