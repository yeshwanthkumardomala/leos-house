// ---------- Soundscape that follows the time of day: birds, cicadas, crickets, frogs, temple bell, mill wheel ----------
const AMB = { started: false, cic: null, mill: null, nextBird: 2, nextCrk: 1, nextFrog: 6, lastHour: null, bellT: 40 };
function ambStart() { const ctx = AUD.ctx; if (!ctx || AMB.started) return; AMB.started = true;
  const mkLoop = (f0, q, type = 'bandpass') => { const s = ctx.createBufferSource(); s.buffer = AUD.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = f0; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(AUD.master); s.start(); return { g, f }; };
  AMB.cic = mkLoop(4600, 6); const lfo = ctx.createOscillator(); lfo.frequency.value = 38; const lg = ctx.createGain(); lg.gain.value = 0.5; const am = ctx.createGain(); am.gain.value = 0.5;
  AMB.cic.g.disconnect(); AMB.cic.g.connect(am); am.connect(AUD.master); lfo.connect(lg); lg.connect(am.gain); lfo.start();
  AMB.mill = mkLoop(90, 0.7, 'lowpass'); }
function chirp(f0, f1, dur, vol, when = 0) { const ctx = AUD.ctx, t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AUD.master); o.start(t); o.stop(t + dur + 0.02); }
function bell(vol) { const ctx = AUD.ctx, t = ctx.currentTime; if (typeof TEO !== 'undefined' && TEO.inited) setTimeout(() => { if (TEO.st !== 'sleep') { TEO.tilt = 0.4; teoBark(2, 0.6); } }, 900); for (const [f, v, d] of [[523, 1, 5], [1046, 0.4, 3.5], [1568, 0.25, 2.5], [784, 0.3, 4]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AUD.master); o.start(t); o.stop(t + d + 0.05); } }
function ambTick(dt) {
  if (!AUD.ctx || !S.sound) return; if (!AMB.started) ambStart(); const ctx = AUD.ctx, now = ctx.currentTime, h = +S.time || 12, rain = +L.rain || 0;
  const inside = Math.max(Math.abs(PL.p[0]), Math.abs(PL.p[2])) < 9 && (ceilingAt([PL.p[0], PL.p[1] + 0.2, PL.p[2]]) < PL.p[1] + 4) ? 0.45 : 1;
  const morning = smooth(5.2, 6.2, h) * (1 - smooth(9.5, 11, h)), midday = smooth(10.5, 12, h) * (1 - smooth(16, 17.5, h)), evening = smooth(17.8, 19, h) + (1 - smooth(4.5, 5.6, h)), dayBirds = smooth(5.5, 7, h) * (1 - smooth(18, 19, h));
  const dry = 1 - Math.min(1, rain), k = inside * (S.slowmo < 1 ? 0.6 : 1);
  AMB.cic.g.gain.setTargetAtTime(0.018 * midday * dry * k * (S.season === 'winter' ? 0.2 : 1), now, 0.8);
  if (AMB.millO === undefined) AMB.millO = objs.find(o => o.d && o.d.built === 'millhouse') || null;
  const mp = AMB.millO && AMB.millO.body.position, md0 = mp ? Math.hypot(PL.p[0] - mp.x, PL.p[2] - mp.z) : 999, md = Number.isFinite(md0) ? md0 : 999; AMB.mill.g.gain.setTargetAtTime(0.08 * clamp(1 - md / 35, 0, 1), now, 0.5);
  if (md < 30 && Math.random() < dt * 0.25) sndCreak(0.9 * clamp(1 - md / 30, 0, 1) + 0.4);
  // birds: busy at dawn, a few through the day
  if ((AMB.nextBird -= dt) < 0) { const busy = morning * 1 + dayBirds * 0.35; AMB.nextBird = 0.8 + Math.random() * (busy > 0.5 ? 2 : 6);
    if (Math.random() < busy * dry) { const v = 0.02 * k * (0.5 + Math.random()), f = 2300 + Math.random() * 2200, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) chirp(f * (1 + (Math.random() - 0.5) * 0.2), f * (0.75 + Math.random() * 0.6), 0.07 + Math.random() * 0.08, v, i * (0.1 + Math.random() * 0.08)); } }
  // crickets after dusk
  if ((AMB.nextCrk -= dt) < 0) { AMB.nextCrk = 0.35 + Math.random() * 0.9; if (Math.random() < evening * (rain > 0.5 ? 0.3 : 1)) for (let i = 0; i < 3; i++) chirp(4300, 4250, 0.035, 0.012 * k, i * 0.07); }
  // frogs in the monsoon
  if ((AMB.nextFrog -= dt) < 0) { AMB.nextFrog = 2 + Math.random() * 5; if (S.season === 'monsoon' && (rain > 0.3 || evening > 0.5) && Math.random() < 0.6) { chirp(220, 140, 0.18, 0.03 * k); chirp(240, 150, 0.14, 0.025 * k, 0.22); } }
  // a far temple bell at 6, 12 and 18, and now and then
  const hr = Math.floor(h); if (AMB.lastHour !== null && hr !== AMB.lastHour && (hr === 6 || hr === 12 || hr === 18)) { bell(0.05 * inside); setTimeout(() => bell(0.045 * inside), 2600); }
  AMB.lastHour = hr; if ((AMB.bellT -= dt) < 0) { AMB.bellT = 80 + Math.random() * 120; if (dayBirds > 0.5 && Math.random() < 0.5) bell(0.025 * inside); }
}
