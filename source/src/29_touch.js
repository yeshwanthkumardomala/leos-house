// ---------- Touch controls: 🎮 Play (PUBG-style) and 🎬 Director, plus gyro look ----------
// Everything here is HTML on top of the canvas, so recordings and renders (canvas only) never contain it.
const TC = { on: isTouch || /[?&]touch=1/.test(location.search), dir: false, stick: null, lock: false, pourHold: false, ctx: null, ctxT: 0, useT: 0 };
const GYRO = { on: false, sens: 1, got: false, ry: 0, rp: 0, lastT: 0 };
try { const g = store.get('gyro1'); if (g) { GYRO.sens = clamp(+g.sens || 1, 0.3, 3); } } catch (e) { }
if (TC.on) {
  document.body.classList.add('tc');
  const st = document.createElement('style'); st.textContent = `
body.tc #joy, body.tc #updown, body.tc #bRoot, body.tc #bBike, body.tc #bThrow, body.tc.dir #cineBar { display: none !important; }
#tc { position: fixed; inset: 0; z-index: 7; pointer-events: none; user-select: none; -webkit-user-select: none; touch-action: none; }
#tc button, #tcL { pointer-events: auto; touch-action: none; }
#tc[hidden], body.tcHide #tc, body.tcUnder #tc { display: none !important; }
#tcL { position: absolute; left: 0; bottom: 0; width: 42vw; height: 62vh; }
.tcBase { position: absolute; width: 128px; height: 128px; margin: -64px 0 0 -64px; border-radius: 50%; border: 2px solid rgba(255,255,255,.45); background: rgba(20,16,12,.22); pointer-events: none; }
.tcKnob { position: absolute; left: 50%; top: 50%; width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%; background: rgba(255,255,255,.55); box-shadow: 0 2px 8px rgba(0,0,0,.35); }
.tcLock { position: absolute; left: 50%; top: -54px; transform: translateX(-50%); font-size: 20px; opacity: .35; } .tcLock.on { opacity: 1; }
#tcHint { position: absolute; left: calc(18vw - 64px + env(safe-area-inset-left,0px)); bottom: calc(14vh + env(safe-area-inset-bottom,0px)); width: 128px; height: 128px; border-radius: 50%; border: 2px dashed rgba(255,255,255,.25); pointer-events: none; }
#tc .b { position: absolute; border-radius: 50%; border: 2px solid rgba(255,255,255,.5); background: rgba(20,16,12,.38); color: #fff; font: 600 13px/1.1 system-ui, sans-serif; display: grid; place-items: center; padding: 0; backdrop-filter: blur(2px); }
#tcJump, #tcCrouch, #tcThrow, #tcZoom { font-size: 20px !important; }
#tc .b.on, #tc .b:active { background: rgba(240,168,64,.75); border-color: #f5c070; }
#tc .pill { position: absolute; border-radius: 22px; border: 2px solid rgba(255,255,255,.5); background: rgba(20,16,12,.55); color: #fff; font: 600 14px system-ui, sans-serif; padding: 9px 16px; white-space: nowrap; max-width: 46vw; overflow: hidden; text-overflow: ellipsis; }
#tc .sm { width: 44px; height: 44px; font-size: 18px; }
#tcCtx { right: calc(150px + env(safe-area-inset-right,0px)); bottom: calc(232px + env(safe-area-inset-bottom,0px)); }
#tcUse { right: calc(26px + env(safe-area-inset-right,0px)); bottom: calc(58px + env(safe-area-inset-bottom,0px)); width: 78px; height: 78px; font-size: 15px; }
#tcJump { right: calc(118px + env(safe-area-inset-right,0px)); bottom: calc(96px + env(safe-area-inset-bottom,0px)); width: 58px; height: 58px; }
#tcCrouch { right: calc(118px + env(safe-area-inset-right,0px)); bottom: calc(30px + env(safe-area-inset-bottom,0px)); width: 52px; height: 52px; }
#tcZoom { right: calc(36px + env(safe-area-inset-right,0px)); bottom: calc(150px + env(safe-area-inset-bottom,0px)); width: 52px; height: 52px; }
#tcThrow { right: calc(100px + env(safe-area-inset-right,0px)); bottom: calc(164px + env(safe-area-inset-bottom,0px)); width: 48px; height: 48px; }
#tcUp { right: calc(190px + env(safe-area-inset-right,0px)); bottom: calc(90px + env(safe-area-inset-bottom,0px)); width: 52px; height: 52px; }
#tcDn { right: calc(190px + env(safe-area-inset-right,0px)); bottom: calc(30px + env(safe-area-inset-bottom,0px)); width: 52px; height: 52px; }
#tcTop { position: absolute; right: calc(10px + env(safe-area-inset-right,0px)); top: var(--tcTop, 70px); display: flex; flex-direction: column; gap: 8px; }
#tcTop .b { position: static; }
#tcBike { position: absolute; right: calc(190px + env(safe-area-inset-right,0px)); bottom: calc(30px + env(safe-area-inset-bottom,0px)); display: flex; gap: 8px; } #tcBike .b { position: static; width: 56px; height: 56px; }
#tcDir { position: absolute; right: calc(12px + env(safe-area-inset-right,0px)); bottom: calc(18px + env(safe-area-inset-bottom,0px)); display: grid; grid-template-columns: repeat(3, auto); gap: 8px; align-items: center; justify-items: center; }
#tcDir .b { position: static; width: 54px; height: 54px; font-size: 12px; }
#tcRec { width: 74px !important; height: 74px !important; border-color: #ff8a7a !important; color: #ff8a7a !important; font-size: 26px !important; grid-row: span 2; }
#tcRec.on { background: rgba(200,40,30,.8) !important; color: #fff !important; }
#tcLens { position: absolute; right: calc(214px + env(safe-area-inset-right,0px)); bottom: calc(24px + env(safe-area-inset-bottom,0px)); display: flex; flex-direction: column; align-items: center; gap: 4px; pointer-events: auto; color: #fff; font: 600 12px system-ui; text-shadow: 0 1px 3px #000; }
#tcLens input { writing-mode: vertical-lr; direction: rtl; height: 130px; width: 30px; accent-color: #f0a840; }
#tcSheet { position: absolute; left: 50%; transform: translateX(-50%); top: var(--tcTop, 70px); z-index: 2; display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 6px; padding: 10px; width: min(300px, 70vw); background: rgba(20,16,12,.9); border-radius: 14px; pointer-events: auto; color: #fff; font: 13px system-ui; }
#tcSheet[hidden] { display: none; } #tcSheet button { position: static; border-radius: 10px; border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.08); color: #fff; padding: 9px 8px; font: 600 13px system-ui; pointer-events: auto; }
#tcSheet button.on { background: rgba(240,168,64,.75); } #tcSheet .full { grid-column: 1 / -1; } #tcSheet input { width: 100%; accent-color: #f0a840; }
#tcStop { position: absolute; left: 50%; top: calc(10px + env(safe-area-inset-top,0px)); transform: translateX(-50%); border-radius: 20px; border: 2px solid #ff8a7a; background: rgba(20,16,12,.5); color: #ff8a7a; font: 700 14px system-ui; padding: 6px 14px; pointer-events: auto; }
body.tc #carryBar { left: max(12px, env(safe-area-inset-left,0px)) !important; right: auto !important; top: var(--tcTop, 70px) !important; bottom: auto !important; flex-direction: row !important; flex-wrap: wrap; max-width: calc(100vw - 90px); gap: 6px !important; }
body.tc #carryBar button { padding: 7px 11px; font-size: 13px; min-height: 0; border-radius: 18px; }
body.tc #carryBar button[data-k="Place"] { display: none; } body.tc #carryBar:not(.paper) button[data-k="Crumple"], body.tc #carryBar:not(.paper) button[data-k="Tear"] { display: none; }
body.filming #tc { visibility: visible !important; } body.filming #tc > *:not(#tcStop) { visibility: hidden !important; } body.filming #tcStop { visibility: visible !important; }
@media (max-height: 520px) { #tcTop { flex-direction: row; } }
@media (orientation: portrait) { #tcL { width: 56vw; height: 46vh; } #tcCtx { bottom: calc(250px + env(safe-area-inset-bottom,0px)); right: 16px; } }`;
  document.head.appendChild(st);
  const tc = document.createElement('div'); tc.id = 'tc'; tc.innerHTML = `
<div id="tcHint"></div><div id="tcL" aria-label="Move stick"></div>
<button id="tcCtx" class="pill" type="button" hidden></button>
<button id="tcUse" class="b" type="button" aria-label="Use">✋<br>Use</button>
<button id="tcJump" class="b" type="button" aria-label="Jump">⤒</button>
<button id="tcCrouch" class="b" type="button" aria-label="Crouch">⤓</button>
<button id="tcZoom" class="b" type="button" aria-label="Zoom">🔍</button>
<button id="tcThrow" class="b" type="button" aria-label="Throw" hidden>↗</button>
<button id="tcUp" class="b" type="button" aria-label="Up" hidden>▲</button><button id="tcDn" class="b" type="button" aria-label="Down" hidden>▼</button>
<div id="tcBike" hidden><button id="tcBell" class="b" type="button" aria-label="Bell">🔔</button><button id="tcBrake" class="b" type="button" aria-label="Brake">Brake</button><button id="tcOff" class="b" type="button" aria-label="Get off">Off</button></div>
<div id="tcTop"><button id="tcMode" class="b sm" type="button" aria-label="Switch play or director">🎬</button><button id="tcView" class="b sm" type="button" aria-label="Camera view">👁</button><button id="tcGyro" class="b sm" type="button" aria-label="Gyro">📱</button></div>
<div id="tcDir" hidden>
  <button id="tcFocus" class="b" type="button">Focus</button><button id="tcAspect" class="b" type="button">16:9</button><button id="tcRec" class="b" type="button" aria-label="Record">●</button>
  <button id="tcStill" class="b" type="button">📷</button><button id="tcRig" class="b" type="button">Rig</button>
  <button id="tcCUp" class="b" type="button" aria-label="Crane up">▲</button><button id="tcCDn" class="b" type="button" aria-label="Crane down">▼</button><button id="tcGrid" class="b" type="button">Grid</button>
</div>
<div id="tcLens" hidden><span id="tcMm">24mm</span><input id="tcLensR" type="range" min="14" max="135" step="1" aria-label="Lens focal length"><span>Lens</span></div>
<div id="tcSheet" hidden></div>
<button id="tcStop" type="button" hidden>■ Stop</button>`;
  document.body.appendChild(tc);
  // ---- left stick (floating) with sprint lock ----
  const L = $('tcL'); let base = null;
  const stickEnd = () => { if (base) base.remove(); base = null; TC.stick = null; if (!TC.lock) { joy.x = joy.y = 0; touchRun = false; } $('tcHint').hidden = false; };
  L.addEventListener('pointerdown', e => { e.preventDefault(); try { L.setPointerCapture(e.pointerId); } catch (er) { } if (TC.lock) { TC.lock = false; touchRun = false; }
    base = document.createElement('div'); base.className = 'tcBase'; base.innerHTML = '<div class="tcKnob"></div><div class="tcLock">🔒</div>'; base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; tc.appendChild(base);
    TC.stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; $('tcHint').hidden = true; });
  L.addEventListener('pointermove', e => { const s = TC.stick; if (!s || s.id !== e.pointerId) return; let dx = (e.clientX - s.x) / 60, dy = (e.clientY - s.y) / 60; const l = Math.hypot(dx, dy);
    const lockZone = !TC.dir && dy < -1.75 && Math.abs(dx) < 0.8; base.querySelector('.tcLock').classList.toggle('on', lockZone); s.lockZone = lockZone;
    if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; touchRun = !TC.dir && Math.min(l, 2) > 0.95 && dy < -0.5;
    base.querySelector('.tcKnob').style.transform = `translate(${dx * 36}px,${dy * 36}px)`; });
  const up = e => { const s = TC.stick; if (!s || s.id !== e.pointerId) return; if (s.lockZone) { TC.lock = true; joy.x = 0; joy.y = -1; touchRun = true; toast('🔒 Auto-run · touch the stick to stop', 1300); } stickEnd(); };
  L.addEventListener('pointerup', up); L.addEventListener('pointercancel', up);
  // ---- hold buttons ----
  const hold = (id, down, upF) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (er) { } b.classList.add('on'); down(); });
    for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => { b.classList.remove('on'); upF && upF(); }); return b; };
  hold('tcJump', () => keys.add(' '), () => keys.delete(' '));
  let crouchOn = false; hold('tcCrouch', () => { crouchOn = !crouchOn; if (crouchOn) keys.add('c'); else keys.delete('c'); $('tcCrouch').style.background = crouchOn ? 'rgba(240,168,64,.75)' : ''; });
  hold('tcUp', () => upDown.v = 1, () => upDown.v = 0); hold('tcDn', () => upDown.v = -1, () => upDown.v = 0);
  hold('tcCUp', () => upDown.v = 1, () => upDown.v = 0); hold('tcCDn', () => upDown.v = -1, () => upDown.v = 0);
  let zoomFov = null; hold('tcZoom', () => { zoomFov = S.fov; setFov(Math.max(20, S.fov * 0.5)); }, () => { if (zoomFov) setFov(zoomFov); zoomFov = null; });
  // Use: tap = act on what's in the middle of the screen (or drop/use the carried thing); hold while carrying = pour/tilt
  hold('tcUse', () => { TC.useT = performance.now(); if (grab && grab.carry) TC.pourHold = true; }, () => {
    const quick = performance.now() - TC.useT < 280; if (TC.pourHold) { TC.pourHold = false; if (!quick) return; }
    if (grab && grab.carry) { if (!useCarried(0.5, 0.5)) dropCarry(); return; } ctxDo(); });
  $('tcThrow').onclick = () => { if (grab && grab.carry) throwCarry(); };
  $('tcCtx').onclick = () => ctxDo();
  // bike
  $('tcBell').onclick = () => { if (AUD.ctx) { tone(2350, 0.12, 0.8); setTimeout(() => tone(2350, 0.12, 0.7), 140); } };
  hold('tcBrake', () => { TC.brake = true; }, () => { TC.brake = false; });
  $('tcOff').onclick = () => { if (BIKE.riding) bikeToggle(); };
  $('tcView').onclick = () => tpCycle();
  $('tcMode').onclick = () => dirSet(!TC.dir);
  $('tcGyro').onclick = () => sheetOpen(sheetOpenFor === 'gyro' ? null : 'gyro');
  // ---- director ----
  const ASPECTS = ['fit', '16:9', '2.39:1', '9:16', '1:1', '4:5'];
  $('tcAspect').onclick = () => { const i = (ASPECTS.indexOf(S.aspect) + 1) % ASPECTS.length; setSel('aspect', ASPECTS[i]); dirSync(); };
  $('tcGrid').onclick = () => { $('cGuides').click(); dirSync(); };
  $('tcFocus').onclick = () => { CINE.pick = 'focus'; toast('Tap the screen where focus should be', 1500); };
  $('tcStill').onclick = () => $('bShot').click();
  $('tcRec').onclick = () => $('bRec').click();
  $('tcRig').onclick = () => sheetOpen(sheetOpenFor === 'rig' ? null : 'rig');
  const lens = $('tcLensR'); lens.oninput = () => { const mm = +lens.value; setFov(2 * Math.atan(12 / mm) / DEG); $('tcMm').textContent = mm + 'mm'; };
  $('tcStop').onclick = () => { try { if (recorder && recorder.state !== 'inactive') recorder.stop(); } catch (e) { } cineStop(); if (typeof STORY !== 'undefined') STORY.run = null; };
  // 3-finger tap brings hidden controls back
  addEventListener('touchstart', e => { if (e.touches.length === 3 && document.body.classList.contains('tcHide')) { document.body.classList.remove('tcHide'); toast('Controls back', 1000); } }, { passive: true });
}
let sheetOpenFor = null;
function sheetOpen(what) { const sh = $('tcSheet'); if (!sh) return; sheetOpenFor = what; sh.hidden = !what; sh.innerHTML = ''; if (!what) return;
  const b = (t, f, on, cls) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; if (on) x.classList.add('on'); if (cls) x.className += ' ' + cls; x.onclick = () => { f(); }; sh.appendChild(x); return x; };
  if (what === 'gyro') { const avail = typeof DeviceOrientationEvent !== 'undefined' || typeof DeviceMotionEvent !== 'undefined';
    b(GYRO.on ? '📱 Gyro: ON' : '📱 Gyro: OFF', () => { gyroSet(!GYRO.on); sheetOpen('gyro'); }, GYRO.on, 'full');
    const lab = document.createElement('label'); lab.className = 'full'; lab.textContent = `Sensitivity ${GYRO.sens.toFixed(1)}×`; const r = document.createElement('input'); r.type = 'range'; r.min = 0.3; r.max = 3; r.step = 0.1; r.value = GYRO.sens;
    r.oninput = () => { GYRO.sens = +r.value; lab.firstChild.textContent = `Sensitivity ${GYRO.sens.toFixed(1)}×`; try { store.set('gyro1', { sens: GYRO.sens }); } catch (e) { } }; lab.appendChild(r); sh.appendChild(lab);
    b('⟲ Recenter', () => { if (lookT) lookT.pitch = 0; cam.pitch = 0; toast('Recentered', 900); }, false, 'full');
    if (!avail) b('No motion sensor on this device', () => { }, false, 'full');
    else if (!window.isSecureContext) b('⚠ Needs an https web page (blocked for downloaded files)', () => { }, false, 'full'); }
  if (what === 'rig') { const R = [['Tripod', () => { cam.anim = null; setSel('shake', 'off'); }], ['Handheld', () => setSel('shake', 'walk')], ['Gyro handheld', () => { setSel('shake', 'light'); gyroSet(true); }],
      ['Dolly in', () => quickMove('dolly')], ['Push-in', () => quickMove('push')], ['Orbit', () => quickMove('orbit')], ['Crane up', () => quickMove('craneUp')], ['Reveal', () => quickMove('reveal')], ['Drone', () => quickMove('drone')],
      ['Follow Leo', () => { if (TP.mode === 0) tpCycle(1); dirSet(false); toast('Following Leo — switch back to 🎬 any time', 1600); }]];
    for (const [t, f] of R) b(t, () => { f(); sheetOpen(null); }, (t === 'Tripod' && S.shake === 'off') || (t === 'Handheld' && S.shake === 'walk')); }
}
function dirSet(on) { if (!$('tc')) return; TC.dir = on; document.body.classList.toggle('dir', on); sheetOpen(null); TC.lock = false; joy.x = joy.y = 0; touchRun = false;
  if (on) { setCinematic(true); setCamMode('fly'); TC.flyX = S.flyX; S.flyX = '0.45'; } else { setCinematic(false); if (TC.flyX) S.flyX = TC.flyX; setCamMode('walk'); }
  toast(on ? '🎬 Director: left stick dollies · swipe pans · ▲▼ crane · ● records' : '🎮 Play', 1600); dirSync(); }
function dirSync() { if (!$('tc')) return; $('tcMode').textContent = TC.dir ? '🎮' : '🎬'; $('tcDir').hidden = !TC.dir; $('tcLens').hidden = !TC.dir;
  $('tcAspect').textContent = S.aspect === 'fit' ? 'Full' : S.aspect.replace(':1', ''); $('tcGrid').classList.toggle('on', !!S.guides);
  const mm = Math.round(12 / Math.tan(S.fov * DEG / 2)); $('tcLensR').value = clamp(mm, 14, 135); $('tcMm').textContent = clamp(mm, 14, 135) + 'mm'; }
// what's in front of you: label + action, with aim help (checks a few points around the middle)
function ctxFind() {
  if (camMode !== 'walk') return null; if (CATCH.cand && !grab) return { label: '🫴 Catch ' + (CATCH.cand.o.label || '').toLowerCase(), act: () => catchNow() }; if (DRAG.on) return { label: '✋ Let go', act: () => dragEnd() }; if (!$('bBike').hidden && !BIKE.riding) return { label: '🚲 Ride the bike', act: () => bikeToggle() };
  if (!$('bRoot').hidden) return { label: $('bRoot').textContent, act: () => $('bRoot').click() };
  if (grab && grab.carry) return { label: '⬇ Drop ' + grab.o.label.toLowerCase(), act: () => { if (!useCarried(0.5, 0.5)) dropCarry(); } };
  const pts = [[0.5, 0.5], [0.46, 0.5], [0.54, 0.5], [0.5, 0.45], [0.5, 0.55], [0.42, 0.52], [0.58, 0.52], [0.5, 0.6]]; let best = null;
  for (const [sx, sy] of pts) { const h = pickAt(sx, sy, false); if (!h || !h.o || h.t > 3.2) continue; const o = h.o; let label = null;
    if (o.name === 'wellcrank') label = '🪣 Turn the well crank';
    else if (o.kind === 'part' && o.joint) label = (Math.abs(o.joint.a) < 0.15 ? '🚪 Open ' : '🚪 Close ') + (o.label || '').toLowerCase();
    else if (o.small && o.body.type === Body.DYNAMIC) label = '✋ Pick up ' + (o.label || '').toLowerCase();
    else if (o.d && o.d.built) label = '⚙ Use ' + (o.label || '').toLowerCase();
    else if (o.label && !o.furn && o.kind !== 'wall' && o.kind !== 'floor' && h.t < 2.4) label = '👆 ' + o.label;
    if (label && (!best || h.t + Math.hypot(sx - 0.5, sy - 0.5) * 4 < best.score)) best = { label, sx, sy, score: h.t + Math.hypot(sx - 0.5, sy - 0.5) * 4 }; }
  return best ? { label: best.label, act: () => { if (!tapThing(best.sx, best.sy) && !tapDoor(best.sx, best.sy)) tryCarry(best.sx, best.sy); } } : null;
}
function ctxDo() { const c = TC.ctx || ctxFind(); if (c) c.act(); else if (!tapThing(0.5, 0.5) && !tapDoor(0.5, 0.5)) tryCarry(0.5, 0.5); }
function tcLayout() { const bar = $('bar'); if (!bar) return; let y = 8; for (const el of bar.querySelectorAll('.brand, #bMenu')) y = Math.max(y, el.getBoundingClientRect().bottom); document.documentElement.style.setProperty('--tcTop', Math.round(y + 10) + 'px'); }
addEventListener('resize', () => setTimeout(tcLayout, 50)); addEventListener('orientationchange', () => setTimeout(tcLayout, 300));
function touchTick(dt) { { const sh = id => { const e = document.getElementById(id); return e && !e.hidden; }; // a settings sheet is open: hide the game controls so they never sit on top of it
    document.body.classList.toggle('tcUnder', sh('panel') || sh('shots') || sh('resetMenu') || sh('menuDrop') || sh('chores') || !!document.querySelector('#epPanel:not([hidden])')); }
  if (!$('tc')) return; if ((TC.layT = (TC.layT || 0) - dt) < 0) { TC.layT = 1; tcLayout(); }
  { const cb = $('carryBar'); if (cb && !cb.hidden) cb.classList.toggle('paper', !!(grab && grab.o.d && grab.o.d.paper)); }
  if ((TC.ctxT -= dt) < 0) { TC.ctxT = 0.18; TC.ctx = TC.dir ? null : ctxFind(); const c = $('tcCtx'); c.hidden = !TC.ctx; if (TC.ctx) c.textContent = TC.ctx.label; }
  const walk = camMode === 'walk' && !TC.dir, fly = camMode === 'fly' && !TC.dir, bike = BIKE.riding;
  for (const id of ['tcUse', 'tcJump', 'tcCrouch', 'tcZoom']) $(id).hidden = TC.dir || bike; $('tcThrow').hidden = !(grab && grab.carry) || TC.dir;
  $('tcUp').hidden = $('tcDn').hidden = !fly; $('tcBike').hidden = !bike || TC.dir; $('tcView').hidden = TC.dir; $('tcGyro').classList.toggle('on', GYRO.on);
  if (bike && TC.brake) { joy.y = Math.max(joy.y, 0); }
  // hold Use while carrying: tilt forward to pour, ease back on release
  if (grab && grab.carry) { const want = TC.pourHold && performance.now() - TC.useT > 250 ? 1.35 : (HOLD.touchTilt ? 0 : HOLD.uPitch); if (TC.pourHold || HOLD.touchTilt) { HOLD.uPitch += (want - HOLD.uPitch) * Math.min(1, dt * 6); HOLD.touchTilt = TC.pourHold || Math.abs(HOLD.uPitch) > 0.02; if (!HOLD.touchTilt) HOLD.uPitch = 0; } }
  const st = $('tcStop'), busy = document.body.classList.contains('filming'); st.hidden = !busy; if (busy) st.textContent = CINE.busy ? 'Rendering…' : recorder ? `■ Stop  ${((performance.now() - recStart) / 1000).toFixed(1)}s` : '■ Stop';
  $('tcRec').classList.toggle('on', !!recorder); $('tcRec').textContent = recorder ? '■' : '●';
}
// ---- gyro: integrate rotation rate (deg/s) into look, mapped for portrait/landscape ----
function gyroSet(on) {
  if (on && !window.isSecureContext) { toast('Gyro needs an https web page — phones block motion sensors for files opened from Downloads or inside the claude.ai preview', 4200); GYRO.on = false; return; }
  if (on && typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    DeviceMotionEvent.requestPermission().then(r => { if (r === 'denied') toast('Motion access was not allowed — allow it in browser settings', 2400); else gyroStart(); }).catch(() => gyroStart()); return; }
  if (on) gyroStart(); else { GYRO.on = false; toast('📱 Gyro off', 900); }
}
function gyroStart() { GYRO.on = true; GYRO.got = false; toast('📱 Gyro on · turn the phone to look', 1400);
  setTimeout(() => { if (GYRO.on && !GYRO.got) { GYRO.on = false; toast('Motion sensor not available here — open the downloaded file in Chrome or Safari', 3500); if (sheetOpenFor === 'gyro') sheetOpen('gyro'); } }, 1800); }
addEventListener('devicemotion', e => {
  const r = e.rotationRate; if (!GYRO.on || !r || r.alpha == null) return; GYRO.got = true;
  const now = performance.now(), dt = GYRO.lastT ? Math.min(0.1, (now - GYRO.lastT) / 1000) : 0.016; GYRO.lastT = now;
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0, a = ((ang % 360) + 360) % 360;
  let yawR, pitR; // deg/s: turning left/right, tilting up/down
  if (a === 90) { yawR = -r.beta; pitR = -r.gamma; } else if (a === 270) { yawR = r.beta; pitR = r.gamma; } else if (a === 180) { yawR = r.gamma; pitR = -r.beta; } else { yawR = -r.gamma; pitR = r.beta; }
  const k = 0.35; GYRO.ry += (yawR - GYRO.ry) * k; GYRO.rp += (pitR - GYRO.rp) * k; // smoothing
  const dz = v => Math.abs(v) < 1.2 ? 0 : v; if (CINE.play || CINE.busy || cam.anim) return;
  const dy = dz(GYRO.ry) * DEG * dt * GYRO.sens, dp = dz(GYRO.rp) * DEG * dt * GYRO.sens; if (!dy && !dp) return;
  const t = lookT || (lookT = { yaw: cam.yaw, pitch: cam.pitch }); t.yaw += dy; t.pitch = clamp(t.pitch + dp, -1.5, 1.5);
});
if (TC.on) { const drop = $('menuDrop'); if (drop) {
  const mk = (id, html, f) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.innerHTML = html; b.onclick = f; drop.appendChild(b); return b; };
  mk('bHideTc', '<span class="tx">🙈 Hide controls</span><span class="ic">🙈</span>', () => { document.body.classList.add('tcHide'); toast('Controls hidden · tap with 3 fingers to bring them back', 2600); });
  mk('bGyroM', '<span class="tx">📱 Gyro look</span><span class="ic">📱</span>', () => setTimeout(() => sheetOpen('gyro'), 150));
  mk('bDirM', '<span class="tx">🎬 Director mode</span><span class="ic">🎬</span>', () => dirSet(!TC.dir)); } dirSync(); }
window.__TC = { TC, GYRO, dirSet, ctxFind, sheetOpen, gyroSet };
