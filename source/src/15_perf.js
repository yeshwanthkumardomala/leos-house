// ---------- speed: auto resolution, stats (H), benchmark (B) and a GPU timer ----------
const tq = gl.getExtension('EXT_disjoint_timer_query_webgl2');
function gpuBegin() { if (!tq || PERF.gpuQ) return false; PERF.gpuQ = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, PERF.gpuQ); return true; }
function gpuEnd(began) { if (began) gl.endQuery(tq.TIME_ELAPSED_EXT); }
function gpuPoll() {
  const q = PERF.gpuQ; if (!q) return;
  if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
    if (!gl.getParameter(tq.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; PERF.gpuMs = PERF.gpuMs ? PERF.gpuMs * 0.9 + ms * 0.1 : ms; if (PERF.bench) PERF.bench.gpu.push(ms); }
    gl.deleteQuery(q); PERF.gpuQ = null; }
}
// called once a frame with the real frame time
function perfFrame(ms) {
  PERF.ft.push(ms); if (PERF.ft.length > 120) PERF.ft.shift();
  if (PERF.bench) { PERF.bench.ft.push(ms); benchStep(ms / 1000); }
  const now = performance.now();
  // auto resolution: drop render size when frames run long, raise it back when there is headroom
  // changes are rare and small, with a floor, so the picture doesn't pump or turn blocky (that read as flicker)
  if (S.dynres && !PERF.bench && !CINE.busy && now - PERF.lastAdj > 2500 && PERF.ft.length >= 60) {
    const r = PERF.ft.slice(-60), avg = r.reduce((a, b) => a + b, 0) / r.length;
    const target = isTouch || S.quality === 'low' ? 33.4 : 16.9, floor = isTouch ? 0.7 : 0.78;
    let ns = PERF.scale; if (avg > target * 1.3) ns = Math.max(floor, PERF.scale - 0.06); else if (avg < target * 0.75) ns = Math.min(1, PERF.scale + 0.04);
    if (ns !== PERF.scale) { PERF.scale = ns; PERF.lastAdj = now; resize(); } }
  if (!S.dynres && PERF.scale !== 1 && !PERF.bench) { PERF.scale = 1; resize(); }
  lagWatch(ms);
  if (PERF.stats && (frameN & 7) === 0) drawStats();
}
function pct(a, p) { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))] || 0; }
const statBox = document.createElement('div'); statBox.id = 'stats'; statBox.hidden = true;
statBox.style.cssText = 'position:fixed;left:max(10px,env(safe-area-inset-left,0px));top:56px;z-index:8;font:12px/1.45 ui-monospace,Menlo,monospace;color:#f3ead8;background:rgba(20,16,12,.72);padding:8px 10px;border-radius:8px;pointer-events:none;white-space:pre';
document.body.appendChild(statBox);
function drawStats() {
  const f = PERF.ft; if (!f.length) return; const avg = f.reduce((a, b) => a + b, 0) / f.length;
  statBox.textContent = `${(1000 / avg).toFixed(0)} fps   ${avg.toFixed(1)} ms\np99 ${pct(f, 0.99).toFixed(1)} ms   max ${Math.max(...f).toFixed(1)} ms\nCPU update ${(PERF.upd || 0).toFixed(1)} ms  draw ${(PERF.ren || 0).toFixed(1)} ms\nGPU ${tq ? PERF.gpuMs.toFixed(1) + ' ms' : 'timer n/a'}\n${canvas.width}×${canvas.height}  scale ${PERF.scale.toFixed(2)}\nquality ${S.quality}  AA ${RT.ms ? RT.ms + '×' : 'off'}  grass ${S.veg !== false ? 'on' : 'off'}`;
}
function toggleStats() { PERF.stats = !PERF.stats; statBox.hidden = !PERF.stats; if (PERF.stats) drawStats(); }
// ---- benchmark: a fixed 24-second flight over house, garden, forest, terraces and pond ----
const BENCH_PATH = [[0, 1.6, 22, 0, -0.05], [-14, 1.6, 8, -1.2, -0.05], [-10, 1.7, -18, -2.6, 0], [0, -8, -62, -3.1, -0.1], [30, 4, 40, 0.6, -0.25], [60, 10, 140, 0.3, -0.2], [70, 2, 175, 0.2, -0.15], [150, 120, 430, 3.6, -0.5]];
function benchStart() {
  if (PERF.bench || CINE.busy) return; closeBench();
  PERF.bench = { t: 0, ft: [], gpu: [], dur: 24, mode: camMode, scale: PERF.scale }; PERF.scale = 1; resize();
  setCamMode('fly'); cam.anim = null; toast('Benchmark running for 24 s — hands off');
}
function benchStep(dt) {
  const B = PERF.bench; B.t += dt; const u = Math.min(1, B.t / B.dur) * (BENCH_PATH.length - 1), i = Math.min(BENCH_PATH.length - 2, Math.floor(u)), f = u - i;
  const a = BENCH_PATH[i], b = BENCH_PATH[i + 1], s = f * f * (3 - 2 * f);
  const x = lerp(a[0], b[0], s), z = lerp(a[2], b[2], s); cam.pos = [x, Math.max(lerp(a[1], b[1], s), TH(x, z) + 2.2), z]; cam.yaw = lerp(a[3], b[3], s); cam.pitch = lerp(a[4], b[4], s);
  if (B.t >= B.dur) benchEnd();
}
function benchEnd() {
  const B = PERF.bench; PERF.bench = null; PERF.scale = B.scale; resize(); if (B.mode === 'walk') setCamMode('walk');
  const f = B.ft.slice(10), avg = f.reduce((a, c) => a + c, 0) / f.length, g = B.gpu.length ? B.gpu.reduce((a, c) => a + c, 0) / B.gpu.length : 0;
  const gl1 = gl.getExtension('WEBGL_debug_renderer_info'), gpu = gl1 ? gl.getParameter(gl1.UNMASKED_RENDERER_WEBGL) : 'unknown GPU';
  const txt = `Leo's House benchmark\n${gpu}\n${canvas.width}×${canvas.height}, quality ${S.quality}, AA ${RT.ms ? RT.ms + '×' : 'off'}, grass ${S.veg !== false ? 'on' : 'off'}\naverage ${(1000 / avg).toFixed(1)} fps (${avg.toFixed(1)} ms)\n1% low ${(1000 / pct(f, 0.99)).toFixed(1)} fps   p99 ${pct(f, 0.99).toFixed(1)} ms   max ${Math.max(...f).toFixed(1)} ms\nGPU ${g ? g.toFixed(1) + ' ms a frame' : 'timer not available in this browser'}\nframes ${f.length}`;
  const box = document.createElement('div'); box.id = 'benchOut';
  box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;background:#201a14;color:#f3ead8;padding:16px 18px;border-radius:12px;max-width:min(92vw,460px);font:13px/1.5 ui-monospace,Menlo,monospace;box-shadow:0 10px 40px rgba(0,0,0,.5)';
  const pre = document.createElement('pre'); pre.style.cssText = 'margin:0 0 12px;white-space:pre-wrap;user-select:text'; pre.textContent = txt;
  const cp = document.createElement('button'); cp.textContent = 'Copy results'; cp.onclick = () => { navigator.clipboard.writeText(txt).then(() => cp.textContent = 'Copied', () => { const r = document.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); }); };
  const cl = document.createElement('button'); cl.textContent = 'Close'; cl.style.marginLeft = '8px'; cl.onclick = closeBench;
  box.append(pre, cp, cl); document.body.appendChild(box);
}
function closeBench() { const b = document.getElementById('benchOut'); if (b) b.remove(); }
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(); if (k === 'h') toggleStats(); if (k === 'b') benchStart(); });
$('bBench').onclick = benchStart; $('bStats').onclick = toggleStats;
$('vegOn').checked = S.veg !== false; $('vegOn').onchange = e => { S.veg = e.target.checked; saveSettings(); };
$('dynres').checked = S.dynres !== false; $('dynres').onchange = e => { S.dynres = e.target.checked; saveSettings(); };
syncUI();

// ---- one button for quality: Fast → Balanced → Beautiful (changes at once, no reload) ----
const QNAME = { low: ['⚡', 'Fast'], med: ['◐', 'Balanced'], high: ['✦', 'Beautiful'] };
function setQuality(q, quiet) { S.quality = q; $('quality').value = q; PERF.scale = 1; PERF.ft.length = 0; resize(); saveSettings(); syncQualBtn(); if (!quiet) toast(`${QNAME[q][0]} ${QNAME[q][1]} quality`); }
function syncQualBtn() { const [i, n] = QNAME[S.quality] || QNAME.med; $('bQual').querySelector('.tx').textContent = `${i} ${n}`; $('bQual').querySelector('.ic').textContent = i; }
$('bQual').onclick = () => setQuality({ low: 'med', med: 'high', high: 'low' }[S.quality] || 'med');
$('quality').addEventListener('change', syncQualBtn); syncQualBtn();
// ---- if it keeps lagging even at the lowest auto resolution, offer Fast once ----
const lagBox = document.createElement('div'); lagBox.hidden = true;
lagBox.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9;background:rgba(32,26,20,.94);color:#f3ead8;padding:10px 12px;border-radius:12px;font:14px/1.4 system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.4);max-width:92vw';
lagBox.innerHTML = '<span>Running slowly here.</span><button id="lagYes" type="button">⚡ Switch to Fast</button><button id="lagNo" type="button">Keep</button>';
document.body.appendChild(lagBox); let lagT = 0, lagAsked = false;
$('lagYes').onclick = () => { lagBox.hidden = true; setQuality(S.quality === 'high' ? 'med' : 'low'); }; $('lagNo').onclick = () => { lagBox.hidden = true; };
function lagWatch(ms) { if (lagAsked || PERF.bench || CINE.busy || S.quality === 'low' || !started) return; const slow = ms > 36 && PERF.scale <= 0.6; lagT = slow ? lagT + ms : Math.max(0, lagT - ms * 0.5);
  if (lagT > 5000) { lagAsked = true; lagBox.querySelector('span').textContent = S.quality === 'high' ? 'Beautiful is heavy on this computer.' : 'Running slowly here.'; lagBox.querySelector('#lagYes').textContent = S.quality === 'high' ? '◐ Switch to Balanced' : '⚡ Switch to Fast'; lagBox.hidden = false; setTimeout(() => lagBox.hidden = true, 12000); } }
// ---- first visit: a short card of the basics ----
function tipsCard() {
  if (store.get('tips1')) return; store.set('tips1', 1);
  const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;background:rgba(32,26,20,.95);color:#f3ead8;padding:18px 20px;border-radius:14px;font:14px/1.55 system-ui,sans-serif;max-width:min(92vw,400px);box-shadow:0 10px 40px rgba(0,0,0,.5)';
  const L = isTouch ? ['Left thumb: walk', 'Drag: look around', 'Tap a small thing: carry it', 'Places: jump anywhere on the hill', '⚡ ◐ ✦ button: speed or beauty'] : ['W A S D: walk · Space: jump', 'Drag the mouse: look around', 'Click doors, lamps, taps · G carries things', 'Places or 1–9: jump anywhere on the hill', '⚡ ◐ ✦ button (top): speed or beauty · H: stats'];
  c.innerHTML = '<b style="font-size:16px">Welcome to Leo\'s House</b><ul style="margin:10px 0 14px;padding-left:18px"></ul><button type="button">Start exploring</button>';
  const ul = c.querySelector('ul'); for (const t of L) { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); }
  c.querySelector('button').onclick = () => c.remove(); document.body.appendChild(c);
}
{ const en = $('enter'), old = en.onclick; en.onclick = e => { old && old(e); tipsCard(); }; }

window.__PERF = PERF;
