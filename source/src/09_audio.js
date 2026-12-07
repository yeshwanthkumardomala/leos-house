// ---------- sound, made in code (no files) ----------
const AUD = { ctx: null, master: null, noise: null, rain: null, wind: null, creak: null, last: new Map() };
function audioStart() {
  if (AUD.ctx) { AUD.ctx.resume && AUD.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const ctx = new AC(); AUD.ctx = ctx;
  AUD.master = ctx.createGain(); AUD.master.gain.value = S.sound ? 0.8 : 0; AUD.master.connect(ctx.destination);
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; AUD.noise = buf;
  const loop = (type, freq, q) => { const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const gn = ctx.createGain(); gn.gain.value = 0; src.connect(f); f.connect(gn); gn.connect(AUD.master); src.start(); return { g: gn, f }; };
  AUD.rain = loop('bandpass', 2400, 0.6); AUD.wind = loop('lowpass', 380, 0.8); AUD.room = loop('lowpass', 160, 0.5);
  // door creak voice
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 140; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 6;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 23; const lg = ctx.createGain(); lg.gain.value = 40; lfo.connect(lg); lg.connect(o.frequency);
  const cg = ctx.createGain(); cg.gain.value = 0; o.connect(bp); bp.connect(cg); cg.connect(AUD.master); o.start(); lfo.start(); AUD.creak = { g: cg, o };
}
function setSound(on) { S.sound = on; if (AUD.master) AUD.master.gain.setTargetAtTime(on ? 0.8 : 0, AUD.ctx.currentTime, 0.05); }
function sndHit(v, kind, key) {
  const ctx = AUD.ctx; if (!ctx || !S.sound || v < 0.6) return;
  const now = ctx.currentTime, lk = AUD.last.get(key) || 0; if (now - lk < 0.09) return; AUD.last.set(key, now);
  const vol = clamp((v - 0.5) / 4, 0.03, 0.9) * (S.slowmo < 1 ? 0.7 : 1), rate = clamp(S.slowmo, 0.3, 1);
  const src = ctx.createBufferSource(); src.buffer = AUD.noise; src.playbackRate.value = rate;
  const f = ctx.createBiquadFilter(), g = ctx.createGain(); src.connect(f); f.connect(g); g.connect(AUD.master);
  let dur = 0.08;
  if (kind === 'soft') { f.type = 'lowpass'; f.frequency.value = 220 + v * 60; dur = 0.16; }
  else if (kind === 'clang') { f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 5; dur = 0.07; tone(520 + Math.random() * 260, vol * 0.3, 0.45 / rate); tone(1310 + Math.random() * 200, vol * 0.12, 0.3 / rate); }
  else if (kind === 'clink') { f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 8; dur = 0.05; tone(1900 + Math.random() * 600, vol * 0.25, 0.3 / rate); tone(4100, vol * 0.1, 0.18 / rate); }
  else { f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 900; f.Q.value = 1.4; dur = 0.06; tone(150 + Math.random() * 160, vol * 0.35, 0.09 / rate); }
  dur /= rate; g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0008, now + dur); src.start(now, Math.random()); src.stop(now + dur + 0.02);
}
function tone(freq, vol, dur) {
  const ctx = AUD.ctx, now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = freq * clamp(S.slowmo, 0.4, 1); o.connect(g); g.connect(AUD.master);
  g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0005, now + dur); o.start(now); o.stop(now + dur + 0.02);
}
let creakLevel = 0;
function sndUpdate(dt, rain, wind, night) {
  if (!AUD.ctx) return; const t = AUD.ctx.currentTime;
  AUD.rain.g.gain.setTargetAtTime(rain * 0.22, t, 0.3); AUD.wind.g.gain.setTargetAtTime(0.02 + wind * 0.12, t, 0.4);
  AUD.room.g.gain.setTargetAtTime(0.025, t, 0.5);
  creakLevel *= Math.exp(-dt * 10); AUD.creak.g.gain.setTargetAtTime(Math.min(0.06, creakLevel * 0.05), t, 0.03);
}
function sndCreak(speed) { creakLevel = Math.max(creakLevel, clamp(speed - 0.4, 0, 1.5)); if (AUD.creak) AUD.creak.o.frequency.setTargetAtTime(110 + speed * 40, AUD.ctx.currentTime, 0.05); }
