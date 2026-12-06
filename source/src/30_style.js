// ---------- Look styles (Natural / Painted / Arcane) + compatibility for any laptop ----------
const STYLES = {
  natural: { paint: 0, stroke: 1, ink: 0.5, bands: 1, bloom: 0.8, sat: 1.06 },
  painted: { paint: { low: 0.3, med: 0.5, high: 0.55 }, stroke: 1, ink: 0.55, bands: 1, bloom: 0.85, sat: 1.06 },
  arcane: { paint: { low: 0.16, med: 0.3, high: 0.4 }, stroke: 0, ink: 0.62, bands: 1.25, bloom: 1.15, sat: 1.1 } };
const STYLE_NAME = { natural: '☀ Natural', painted: '🖌 Painted', arcane: '✨ Arcane' };
function setStyle(n, quiet) { const P = STYLES[n] || STYLES.arcane; S.style = n;
  for (const k in P) { const v = typeof P[k] === 'object' ? P[k][S.quality] ?? P[k].med : P[k]; S[k] = v; const el = $(k); if (el) { el.value = v; el.dispatchEvent(new Event('input')); } }
  if (n === 'arcane' && S.grade !== 'natural') { S.grade = 'natural'; setSel('grade', 'natural'); }
  saveSettings(); syncStyleUi(); if (!quiet) toast(STYLE_NAME[n] + ' look', 1100); }
function syncStyleUi() { const b = $('bStyle'); if (b) b.querySelector('.tx').textContent = '🎨 Look: ' + STYLE_NAME[S.style || 'natural'].slice(2); const r = $('arcK'); if (r) { r.value = S.arcK ?? 0.8; r.closest('.arcRow').hidden = S.style !== 'arcane'; } }
// first run of this version: everyone gets the Arcane look (they can switch back in the menu)
if (!S.v14) { S.v14 = true; S.arcK = 0.8; setStyle('arcane', true); }
// when the quality tier changes, re-fit the painted filter cost to it
{ const sq = setQuality; setQuality = (q, quiet) => { sq(q, quiet); if (S.style && S.style !== 'natural') setStyle(S.style, true); }; }
$('quality').addEventListener('change', () => setTimeout(() => { if (S.style && S.style !== 'natural') setStyle(S.style, true); }, 0));
{ const drop = $('menuDrop'); if (drop) {
  const b = document.createElement('button'); b.id = 'bStyle'; b.type = 'button'; b.innerHTML = '<span class="tx">🎨 Look</span><span class="ic">🎨</span>';
  b.onclick = () => setStyle({ arcane: 'painted', painted: 'natural', natural: 'arcane' }[S.style || 'natural']); drop.insertBefore(b, drop.firstChild);
  const row = document.createElement('label'); row.className = 'arcRow'; row.style.cssText = 'grid-column:1/-1;display:flex;align-items:center;gap:8px;color:#fff;font:600 13px system-ui;padding:2px 4px';
  row.innerHTML = 'Arcane strength <input id="arcK" type="range" min="0" max="1" step="0.05" style="flex:1;accent-color:#f0a840">'; drop.insertBefore(row, b.nextSibling);
  $('arcK').oninput = e => { S.arcK = +e.target.value; saveSettings(); }; syncStyleUi(); } }
// ---- safety: a graphics driver reset brings the world back instead of a black screen ----
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); try { saveSettings(); } catch (er) { } toast('Graphics were reset by the system — reloading…', 3000); setTimeout(() => location.reload(), 1500); });
// ---- auto quality tier: measured on this device after you step in (first time only, or after a big change) ----
const TIER = { t: 0, ft: [], done: !!store.get('tier14') };
function tierTick(dt) { if (TIER.done || !$('load').classList.contains('gone') || CINE.busy || PERF.bench) return; TIER.t += dt; if (TIER.t < 2) return; TIER.ft.push(dt * 1000);
  if (TIER.ft.length < 150) return; TIER.done = true; const a = TIER.ft.slice().sort((x, y) => x - y), med = a[a.length >> 1]; let q = S.quality;
  if (med > 40 && q !== 'low') q = 'low'; else if (med > 26 && q === 'high') q = 'med'; else if (med < 9 && q === 'med' && !isTouch) q = 'high';
  try { store.set('tier14', { med: Math.round(med), q }); } catch (e) { }
  if (q !== S.quality) { setQuality(q, true); toast(`Set ${QNAME[q][0]} ${QNAME[q][1]} quality for this device (${Math.round(1000 / med)} fps measured) — change any time in Menu`, 3600); } }
// ---- optional 30 fps cap (battery, heat, fans) ----
{ const drop = $('menuDrop'); if (drop) { const b = document.createElement('button'); b.id = 'bCap'; b.type = 'button';
  const sync = () => { b.innerHTML = `<span class="tx">🔋 ${S.cap30 ? '30 fps cap: on' : '30 fps cap: off'}</span><span class="ic">🔋</span>`; b.classList.toggle('on', !!S.cap30); };
  b.onclick = () => { S.cap30 = !S.cap30; saveSettings(); sync(); toast(S.cap30 ? 'Capped at 30 fps — cooler and quieter' : 'Full frame rate', 1400); }; sync(); drop.appendChild(b); } }
window.__STY = { setStyle, TIER, arcLight };
