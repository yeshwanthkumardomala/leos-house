// ---------- settings, lighting, rendering, input, UI ----------
const $ = id => document.getElementById(id);
const S = { time: 16.0, az: 36, el: 34, sunPow: 1, rays: 1, warm: 0.7, lampPow: 1, weather: 'clear', wind: 0.3, leaves: 0.7,
  fov: 75, speed: 1.6, kDur: 8, kEase: 'smooth', brush: 2, grain: 0.55, sat: 1.06, expo: 1.0, bloom: 0.8,
  aspect: 'fit', res: '720', fps: '30', dur: 8, quality: 'med', slowmo: 1, stroke: 1, ink: 0.5, bands: 1, paint: 0, veg: true, dynres: true, sound: true, roof: true, ghost: true, cut: 'all',
  mm: 16, look: 1, smoothTurn: true, walkSp: '1.5', flyX: '1', grade: 'natural', fstop: '0', focusMode: 'auto', focus: 3, shake: 'off', mblur: false,
  follow: 'off', bars: '0', guides: false, safe: false, renderWhat: 'path',
  season: 'monsoon', pPreset: 'real', pG: 9.81, pF: 0.45, pB: 0.12, pW: 1, pH: 330, pD: 1, pCS: 1, pCW: 1, pCX: 0, pAcc: 'normal' };
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) { S.quality = 'low'; S.pAcc = 'low'; }
const store = { get(k) { try { return JSON.parse(localStorage.getItem('leoroom.' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('leoroom.' + k, JSON.stringify(v)); } catch (e) { } } };
{ const s7 = store.get('settings7'); if (s7) Object.assign(S, s7); else { const s6 = store.get('settings6'); if (s6) { Object.assign(S, s6); S.paint = 0.3; S.brush = 2; S.stroke = 1; } } }
// first open of this version: pick the quality from the graphics chip, and start with the clean look
if (!S.v13) { S.v13 = true; S.paint = 0;
  const e = gl.getExtension('WEBGL_debug_renderer_info'), r = e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
  S.quality = isTouch ? 'low' : /RTX|GTX 1[0-9]|Radeon RX|Radeon Pro|Apple M[1-9] (Pro|Max|Ultra)/i.test(r) ? 'high' : 'med'; S.dynres = true; }
S.mm = Math.round(12 / Math.tan(S.fov * DEG / 2));
// ---- the look in one place: change these to restyle the whole world ----
const PERF = { scale: 1, ft: [], lastAdj: 0, stats: false, gpuMs: 0, gpuQ: null, bench: null };
const LOOKCFG = {
  toon: 0.75,                       // 0 smooth light … 1 hard painted bands (scaled by the Light bands slider)
  shadowTint: [0.80, 0.78, 1.06],   // shadows lean violet
  shadowTintK: 0.45,
  rim: 0.35,                        // sky-light rim on silhouettes
  ink: 0.5,                         // default ink line strength
  bloomThreshold: 0.7, glow: 0.16,  // see FS_DOWN / render()
  grass: { low: 14, med: 24, high: 32 } // grass radius in metres (VEG_Q holds the rest)
};
const QUAL = { low: { h: 540, sm: 1024, brush: 1, rays: 8, iters: 4, msaa: 0 }, med: { h: 720, sm: 2048, brush: 2, rays: 12, iters: 6, msaa: 2 }, high: { h: 1080, sm: 2048, brush: 2, rays: 24, iters: 7, msaa: 4 } };

// ---- light model from settings ----
const L = {};
function sunFromTime(t) {
  const k = (t - 6) / 12.6; return { el: Math.max(2, 68 * Math.sin(PI * clamp(k, 0, 1))), az: lerp(-70, 70, clamp(k, 0, 1)) };
}
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const sc3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const WX = { clear: { sun: 1, fog: 0, rain: 0, sky: 1, rays: 1, dap: 1 }, haze: { sun: 0.8, fog: 0.35, rain: 0, sky: 1.05, rays: 1.5, dap: 0.8 },
  fog: { sun: 0.4, fog: 0.85, rain: 0, sky: 0.95, rays: 2.2, dap: 0.35 }, rain: { sun: 0.1, fog: 0.5, rain: 1, sky: 0.55, rays: 0.6, dap: 0.2 },
  storm: { sun: 0.04, fog: 0.55, rain: 1.6, sky: 0.38, rays: 0.4, dap: 0.1 } };
let flash = 0, nextFlash = 3;
function computeLight(time) {
  const w = WX[S.weather] || WX.clear;
  const el = S.el * DEG, az = S.az * DEG;
  L.sun = vnorm([Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]);
  const day = smooth(5.4, 7.0, S.time) * (1 - smooth(18.3, 19.6, S.time)); L.day = day; L.night = 1 - day;
  const low = 1 - smooth(4, 35, S.el);
  const sunCol = mix3([1.0, 0.86, 0.66], [1.0, 0.52, 0.22], low);
  L.sunC = sc3(sunCol, 5.0 * S.sunPow * day * w.sun * (1 - low * 0.35));
  L.sky = vadd(sc3(mix3([0.62, 0.62, 0.66], [0.9, 0.62, 0.45], low * 0.6), 1.0 * day * w.sky), sc3([0.10, 0.13, 0.24], 0.5 * L.night));
  if (S.weather === 'rain' || S.weather === 'storm') L.sky = vadd(sc3([0.5, 0.58, 0.68], 0.9 * day), sc3([0.10, 0.13, 0.24], 0.5 * L.night));
  L.amb = vadd(sc3([0.36, 0.22, 0.12], 0.6 * day * (0.5 + 0.5 * w.sun)), sc3([0.05, 0.05, 0.08], L.night));
  const fl = 1 + 0.05 * Math.sin(time * 13.1) + 0.035 * Math.sin(time * 23.7 + 1) + 0.02 * Math.sin(time * 41.3);
  L.lampFl = S.lampPow > 0 ? fl * Math.min(1, S.lampPow) : 0;
  const lk = S.lampPow * (0.5 + 2.2 * L.night + (S.weather === 'rain' || S.weather === 'storm' ? 0.8 : 0)) * fl;
  L.lampC = sc3([1.0, 0.6, 0.26], lk); L.lampC2 = sc3([1.0, 0.6, 0.26], lk * (0.6 + 0.4 * L.night) * (1 + 0.04 * Math.sin(time * 17.3)));
  // sky dome colours
  const dTop = mix3([0.20, 0.38, 0.78], [0.30, 0.34, 0.62], low), dHor = mix3([0.80, 0.84, 0.86], [1.0, 0.66, 0.42], low);
  const nTop = [0.02, 0.03, 0.07], nHor = [0.06, 0.07, 0.13];
  L.top = mix3(nTop, dTop, day); L.hor = mix3(nHor, dHor, day);
  L.cloud = mix3([0.08, 0.09, 0.14], mix3([1, 0.97, 0.92], [1, 0.75, 0.55], low), day);
  L.far = mix3([0.05, 0.06, 0.1], mix3([0.56, 0.66, 0.80], [0.62, 0.55, 0.62], low), day);
  L.mid = mix3([0.03, 0.05, 0.06], mix3([0.30, 0.46, 0.48], [0.36, 0.38, 0.38], low), day);
  L.near = mix3([0.02, 0.03, 0.03], [0.14, 0.27, 0.16], day);
  L.mist = mix3([0.08, 0.09, 0.13], mix3([0.86, 0.89, 0.92], [0.98, 0.78, 0.62], low), day);
  if (w.rain > 0) { const g = 0.55; L.top = mix3(L.top, sc3([0.5, 0.53, 0.57], day), g); L.hor = mix3(L.hor, sc3([0.62, 0.64, 0.66], day), g); L.cloud = mix3(L.cloud, sc3([0.55, 0.57, 0.6], day), 0.7); }
  L.fog = w.fog; L.rain = w.rain; L.skyExp = (1.35 * day + 0.35) * w.sky; L.dap = S.leaves * w.dap; L.rays = S.rays * w.rays;
  // lightning
  if (S.weather === 'storm') { nextFlash -= 1 / 60; if (nextFlash < 0) { flash = 1; nextFlash = 2 + Math.random() * 6; } }
  flash *= 0.86; if (flash < 0.01) flash = 0;
  L.flash = flash * (Math.sin(time * 60) > 0 ? 1 : 0.4);
  if (L.flash > 0) { L.sky = vadd(L.sky, sc3([0.7, 0.75, 1.0], L.flash * 2.5)); L.skyExp *= 1 + L.flash * 2; }
  if (S.season !== 'monsoon') seasonLight();
}

