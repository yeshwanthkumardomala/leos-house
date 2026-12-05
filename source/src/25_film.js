// ---------- 🎞 filmmaker tools: storyboard and timeline, your audio and subtitles in renders, export presets, photo album, invention reels ----------
// ---- photo album: every still (and every painting) is kept, with a caption; export a collage ----
const ALBUM = { items: [] };
try { ALBUM.items = store.get('album1') || []; } catch (e) { }
const albumSave = () => { try { store.set('album1', ALBUM.items.slice(-30)); } catch (e) { ALBUM.items.splice(0, 5); } };
function albumAdd(url, cap) { ALBUM.items.push({ url, cap: cap || 'Still · ' + new Date().toLocaleString(), t: Date.now() }); if (ALBUM.items.length > 30) ALBUM.items.shift(); albumSave(); }
function thumbOf(src, w = 640) { const c = document.createElement('canvas'), r = src.height / src.width; c.width = w; c.height = Math.round(w * r); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }
const panel = (id) => { const d = document.createElement('div'); d.id = id; d.hidden = true; d.style.cssText = 'position:fixed;inset:max(56px,env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) max(10px,env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));z-index:9;overflow:auto;background:rgba(24,19,14,.96);color:#f3ead8;border-radius:14px;padding:14px 16px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5)'; document.body.appendChild(d); return d; };
const albumEl = panel('album');
function albumOpen() {
  albumEl.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:18px;flex:1">📸 Photo album</b><button type="button" id="alCol">Export collage</button><button type="button" id="alX">✕ Close</button></div><div id="alG" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:10px"></div>';
  const G = albumEl.querySelector('#alG'); if (!ALBUM.items.length) G.textContent = 'No photos yet · take a 📸 Still or paint on the easel.';
  ALBUM.items.slice().reverse().forEach(it => { const c = document.createElement('div'); c.style.cssText = 'background:#2a221a;border-radius:8px;padding:6px'; const im = new Image(); im.src = it.url; im.style.cssText = 'width:100%;border-radius:6px;display:block';
    const cap = document.createElement('input'); cap.value = it.cap; cap.style.cssText = 'width:100%;margin-top:4px;box-sizing:border-box'; cap.onchange = () => { it.cap = cap.value; albumSave(); };
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:4px;margin-top:4px'; const dl = document.createElement('button'); dl.type = 'button'; dl.textContent = '⬇ Save'; dl.onclick = () => fetch(it.url).then(r => r.blob()).then(b => saveFile(b, 'leos-house-' + it.t + '.jpg'));
    const del = document.createElement('button'); del.type = 'button'; del.textContent = '🗑'; del.onclick = () => { ALBUM.items.splice(ALBUM.items.indexOf(it), 1); albumSave(); albumOpen(); }; row.append(dl, del); c.append(im, cap, row); G.appendChild(c); });
  albumEl.querySelector('#alX').onclick = () => { albumEl.hidden = true; };
  albumEl.querySelector('#alCol').onclick = () => { const list = ALBUM.items.slice(-9); if (!list.length) return; const n = Math.ceil(Math.sqrt(list.length)), cw = 640, ch = 360, cv = document.createElement('canvas'); cv.width = n * cw + (n + 1) * 16; cv.height = Math.ceil(list.length / n) * (ch + 34) + 16; const ctx = cv.getContext('2d'); ctx.fillStyle = '#f3ead2'; ctx.fillRect(0, 0, cv.width, cv.height);
    let left = list.length; list.forEach((it, i) => { const im = new Image(); im.onload = () => { const x = 16 + (i % n) * (cw + 16), y = 16 + Math.floor(i / n) * (ch + 34); ctx.drawImage(im, x, y, cw, ch); ctx.fillStyle = '#2a2a3a'; ctx.font = '20px "Segoe Print",cursive'; ctx.fillText(it.cap.slice(0, 50), x, y + ch + 24); if (--left === 0) cv.toBlob(b => saveFile(b, 'leos-house-collage.png'), 'image/png'); }; im.src = it.url; }); };
  albumEl.hidden = false;
}
// ---- storyboard: shots as cards (camera, move, time of day, weather, subtitle, length); reorder; preview; render all into one MP4 ----
const STORY = { cards: [], run: null, audio: null, audioName: '' };
try { STORY.cards = store.get('story1') || []; } catch (e) { }
const storySave = () => { try { store.set('story1', STORY.cards.map(c => Object.assign({}, c, { thumb: c.thumb }))); } catch (e) { } };
const MOVES = { hold: 'Hold still', dolly: 'Dolly in', pan: 'Slow pan', crane: 'Crane up', orbit: 'Orbit', push: 'Push in' };
function cardKeys(c) { const k = c.key, D = c.dur, f = [Math.sin(k.yaw), 0, -Math.cos(k.yaw)], tp = vadd(k.pos, vsc(f, 4)), k0 = Object.assign({}, k, { seg: 0 });
  if (c.move === 'dolly') return [k0, Object.assign({}, k, { pos: vadd(k.pos, vsc(f, 1.4)), seg: D })];
  if (c.move === 'pan') return [k0, Object.assign({}, k, { yaw: k.yaw + 0.5, seg: D })];
  if (c.move === 'crane') return [k0, Object.assign({}, k, { pos: vadd(k.pos, [0, 1.6, 0]), pitch: k.pitch - 0.3, seg: D })];
  if (c.move === 'push') return [k0, Object.assign({}, k, { pos: vadd(k.pos, vsc(f, 0.8)), fov: k.fov * 0.8, seg: D })];
  if (c.move === 'orbit') { const r = vsub(k.pos, tp), a = 0.7, rot = [r[0] * Math.cos(a) - r[2] * Math.sin(a), r[1], r[0] * Math.sin(a) + r[2] * Math.cos(a)]; return [lookKey(k.pos, tp, k.fov, 0), lookKey(vadd(tp, rot), tp, k.fov, D)]; }
  return [k0, Object.assign({}, k, { seg: D })]; }
function storyAdd() { const th = thumbOf(canvas, 240).toDataURL('image/jpeg', 0.7);
  STORY.cards.push({ key: keyNow(), move: 'hold', dur: 3, time: S.time, weather: S.weather, season: S.season, sub: '', thumb: th }); storySave(); storyOpen(); toast('Shot card added', 1000); }
function storyApply(c) { S.time = c.time; S.weather = c.weather; if (c.season) S.season = c.season; syncUI(); }
// during preview or render, each card sets its own time and weather, and shows its subtitle
function storyTick(dt) { const R = STORY.run; if (!R) return; R.t += dt; let acc = 0, idx = -1; for (let i = 0; i < STORY.cards.length; i++) { acc += STORY.cards[i].dur; if (R.t < acc) { idx = i; break; } } if (idx < 0) idx = STORY.cards.length - 1;
  if (idx !== R.i) { R.i = idx; storyApply(STORY.cards[idx]); } STORY.sub = STORY.cards[idx] ? STORY.cards[idx].sub : ''; subEl.textContent = STORY.sub; subEl.hidden = !STORY.sub; }
function storyPlay(render) { if (!STORY.cards.length) { toast('Add a shot card first', 1400); return; } STORY.run = { t: 0, i: -1 }; CINE.shots = STORY.cards.map(c => ({ name: '', keys: cardKeys(c), ease: 'smooth' })); storyEl.hidden = true;
  if (render) { S.renderWhat = 'shots'; syncUI(); cineRender().then(() => { STORY.run = null; subEl.hidden = true; }); } else { setCamMode('fly'); playShots(CINE.shots, () => { STORY.run = null; subEl.hidden = true; }); } }
const subEl = document.createElement('div'); subEl.id = 'subs'; subEl.hidden = true; subEl.style.cssText = 'position:fixed;left:50%;bottom:calc(9% + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:6;color:#fff;font:600 clamp(16px,2.6vw,28px)/1.3 system-ui,sans-serif;text-shadow:0 2px 6px #000;max-width:86vw;text-align:center;pointer-events:none'; document.body.appendChild(subEl);
const storyEl = panel('story');
function storyOpen() {
  storyEl.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:18px;flex:1">🗂 Storyboard</b><button type="button" id="sbAdd">＋ Add this view</button><button type="button" id="sbPrev">▶ Preview</button><button type="button" id="sbRend">🎞 Render all</button><button type="button" id="sbX">✕</button></div>' +
    '<div style="margin:8px 0;font-size:13px;opacity:.85">Timeline: each card plays in order for its length. Card time and weather apply as it plays. Subtitles are burned into the video.</div><div id="sbTL" style="display:flex;height:22px;border-radius:6px;overflow:hidden;margin-bottom:8px"></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">Music or voice for renders: <input type="file" id="sbAud" accept="audio/*"><span id="sbAudN" style="opacity:.8"></span> · Export: <select id="sbPre"><option value="">preset…</option><option value="short">9:16 Shorts 1080p</option><option value="yt">16:9 YouTube 1080p</option><option value="4k">4K still</option><option value="thumb">Thumbnail with title</option></select></div><div id="sbList" style="display:flex;flex-direction:column;gap:8px"></div>';
  const tl = storyEl.querySelector('#sbTL'), tot = STORY.cards.reduce((a, c) => a + c.dur, 0) || 1; STORY.cards.forEach((c, i) => { const s = document.createElement('div'); s.style.cssText = `flex:${c.dur};background:hsl(${i * 57 % 360},45%,40%);border-right:1px solid #000;font-size:11px;padding:2px 4px;overflow:hidden;white-space:nowrap`; s.textContent = `${i + 1} · ${c.dur}s`; tl.appendChild(s); });
  const list = storyEl.querySelector('#sbList');
  STORY.cards.forEach((c, i) => { const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:8px;align-items:center;background:#2a221a;border-radius:8px;padding:6px;flex-wrap:wrap';
    const im = new Image(); im.src = c.thumb; im.style.cssText = 'width:120px;border-radius:4px'; const n = document.createElement('b'); n.textContent = i + 1;
    const mv = document.createElement('select'); for (const [k, v] of Object.entries(MOVES)) { const o = document.createElement('option'); o.value = k; o.textContent = v; mv.appendChild(o); } mv.value = c.move; mv.onchange = () => { c.move = mv.value; storySave(); };
    const du = document.createElement('input'); du.type = 'number'; du.min = 1; du.max = 30; du.step = 0.5; du.value = c.dur; du.style.width = '56px'; du.onchange = () => { c.dur = clamp(+du.value || 3, 1, 30); storySave(); storyOpen(); };
    const tm = document.createElement('input'); tm.type = 'range'; tm.min = 5; tm.max = 21; tm.step = 0.25; tm.value = c.time; tm.title = 'Time of day'; tm.onchange = () => { c.time = +tm.value; storySave(); };
    const we = document.createElement('select'); for (const w of ['clear', 'cloudy', 'rain', 'storm', 'mist']) { const o = document.createElement('option'); o.value = w; o.textContent = w; we.appendChild(o); } we.value = c.weather; we.onchange = () => { c.weather = we.value; storySave(); };
    const sb = document.createElement('input'); sb.placeholder = 'Subtitle (optional)'; sb.value = c.sub; sb.style.flex = '1'; sb.style.minWidth = '140px'; sb.onchange = () => { c.sub = sb.value; storySave(); };
    const bt = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; return b; };
    r.append(n, im, mv, du, 's', tm, we, sb, bt('↑', () => { if (i) { STORY.cards.splice(i - 1, 0, STORY.cards.splice(i, 1)[0]); storySave(); storyOpen(); } }), bt('↓', () => { if (i < STORY.cards.length - 1) { STORY.cards.splice(i + 1, 0, STORY.cards.splice(i, 1)[0]); storySave(); storyOpen(); } }), bt('🗑', () => { STORY.cards.splice(i, 1); storySave(); storyOpen(); })); list.appendChild(r); });
  if (!STORY.cards.length) list.textContent = 'No cards yet · frame a shot, then press ＋ Add this view.';
  storyEl.querySelector('#sbAdd').onclick = () => { storyEl.hidden = true; setTimeout(storyAdd, 60); }; storyEl.querySelector('#sbPrev').onclick = () => storyPlay(false); storyEl.querySelector('#sbRend').onclick = () => storyPlay(true); storyEl.querySelector('#sbX').onclick = () => { storyEl.hidden = true; };
  storyEl.querySelector('#sbAudN').textContent = STORY.audioName; storyEl.querySelector('#sbAud').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const ac = AUD.ctx || new AudioContext(); STORY.audio = await ac.decodeAudioData(await f.arrayBuffer()); STORY.audioName = f.name + ' · added to renders'; storyOpen(); } catch (er) { toast('Could not read that audio file', 1800); } };
  storyEl.querySelector('#sbPre').onchange = e => exportPreset(e.target.value); storyEl.hidden = false;
}
function setSel2(id, v) { const el = $(id); if (el) { el.value = v; el.dispatchEvent(new Event('change')); } }
function exportPreset(p) { if (p === 'short') { setSel2('aspect', '9:16'); setSel2('res', '1080'); setSel2('fps', '30'); toast('Set for 9:16 Shorts · 1080p · 30 fps', 1800); }
  if (p === 'yt') { setSel2('aspect', '16:9'); setSel2('res', '1080'); setSel2('fps', '30'); toast('Set for 16:9 YouTube · 1080p · 30 fps', 1800); }
  if (p === '4k') { setSel2('res', '2160'); setTimeout(() => $('bShot').click(), 50); }
  if (p === 'thumb') { const t = prompt ? null : null; thumbTitle(); } }
function thumbTitle() { const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:10;background:#2a221a;color:#f3ead8;padding:14px;border-radius:12px'; box.innerHTML = '<b>Thumbnail title</b><br><input id="thT" style="width:260px;margin:8px 0" value="Leo & Teo"><br><button type="button" id="thGo">Make thumbnail</button>'; document.body.appendChild(box);
  box.querySelector('#thGo').onclick = () => { const title = box.querySelector('#thT').value; box.remove(); THUMB.title = title; THUMB.req = true; }; }
const THUMB = { req: false, title: '' };
// after a frame is drawn: thumbnails and album copies of stills
function filmCapture() {
  if (THUMB.req) { THUMB.req = false; const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d'); const a = canvas.width / canvas.height, sw = a > 16 / 9 ? canvas.height * 16 / 9 : canvas.width, sh = sw * 9 / 16; x.drawImage(canvas, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh, 0, 0, 1280, 720);
    const g = x.createLinearGradient(0, 400, 0, 720); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); x.fillStyle = g; x.fillRect(0, 400, 1280, 320);
    x.font = '900 96px system-ui,sans-serif'; x.lineWidth = 10; x.strokeStyle = '#1a120c'; x.fillStyle = '#ffd25a'; x.strokeText(THUMB.title, 60, 650); x.fillText(THUMB.title, 60, 650);
    c.toBlob(b => saveFile(b, 'leos-house-thumbnail.png'), 'image/png'); albumAdd(thumbOf(c).toDataURL('image/jpeg', 0.8), 'Thumbnail · ' + THUMB.title); }
  if (FILM.stillReq) { FILM.stillReq = false; albumAdd(thumbOf(canvas).toDataURL('image/jpeg', 0.8)); }
}
const FILM = { stillReq: false };
$('bShot').addEventListener('click', () => { FILM.stillReq = true; });
// subtitles burned into rendered frames: a 2D copy of each frame with the line drawn on it
const subCv = document.createElement('canvas'), subCtx = subCv.getContext('2d');
function frameSource() { if (!STORY.run || !STORY.sub) return canvas; if (subCv.width !== canvas.width) { subCv.width = canvas.width; subCv.height = canvas.height; }
  subCtx.drawImage(canvas, 0, 0); const fs = Math.round(canvas.height * 0.045); subCtx.font = `600 ${fs}px system-ui,sans-serif`; subCtx.textAlign = 'center'; subCtx.lineWidth = fs * 0.18; subCtx.strokeStyle = 'rgba(0,0,0,.85)'; subCtx.fillStyle = '#fff';
  const y = canvas.height * (1 - 0.09 - letterBars(canvas.width, canvas.height)); subCtx.strokeText(STORY.sub, canvas.width / 2, y); subCtx.fillText(STORY.sub, canvas.width / 2, y); return subCv; }
// your music or voice under the render: encoded with the video
async function audioTrack(muxer, durS) { const A = STORY.audio; if (!A || typeof AudioEncoder === 'undefined') return;
  const sr = A.sampleRate, ch = Math.min(2, A.numberOfChannels), total = Math.min(A.length, Math.floor(durS * sr)); let err = null;
  const enc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { err = e; } }); enc.configure({ codec: FILM.acodec === 'aac' ? 'mp4a.40.2' : 'opus', sampleRate: sr, numberOfChannels: ch, bitrate: 160000 });
  const step = 4096; for (let i = 0; i < total && !err; i += step) { const n = Math.min(step, total - i), buf = new Float32Array(n * ch); for (let c = 0; c < ch; c++) buf.set(A.getChannelData(c).subarray(i, i + n), c * n);
    const ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: n, numberOfChannels: ch, timestamp: Math.round(i / sr * 1e6), data: buf }); enc.encode(ad); ad.close(); }
  await enc.flush(); enc.close(); }
async function audioCfg() { const A = STORY.audio; if (!A || typeof AudioEncoder === 'undefined') return null; const ch = Math.min(2, A.numberOfChannels);
  for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) { try { const r = await AudioEncoder.isConfigSupported({ codec, sampleRate: A.sampleRate, numberOfChannels: ch, bitrate: 160000 }); if (r.supported) { FILM.acodec = mux; return { codec: mux, numberOfChannels: ch, sampleRate: A.sampleRate }; } } catch (e) { } } return null; }
// ---- invention reels: a short vertical clip of each invention attempt, ready for Shorts ----
const REEL = { on: false, start() { if (!this.on || recorder) return; this.prev = S.aspect; setSel2('aspect', '9:16'); const d = S.dur; S.dur = 7; startRec(); S.dur = d; setTimeout(() => setSel2('aspect', this.prev), 7500); }, mark() { } };
// ---- buttons in the cinematic bar ----
{ const bar = $('cineBar'); if (bar) { const mk = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; bar.insertBefore(b, bar.lastChild); };
  mk('🗂 Storyboard', storyOpen); mk('📸 Album', albumOpen); } }
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.repeat) return; const k = e.key.toLowerCase(); if (k === 'u') storyOpen(); if (k === 'y') albumOpen(); });
