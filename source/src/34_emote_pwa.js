// ---------- Leo emotes (Shift+1…6, Menu, 😊 on phones) ----------
const EMOTES = [['wave', '👋 Wave'], ['laugh', '😄 Laugh'], ['think', '🤔 Think'], ['point', '👉 Point'], ['cheer', '🙌 Cheer'], ['sit', '🧘 Sit down']];
const EMO = { k: null, t: 0, temp: false };
function emote(k) { EMO.k = k; EMO.t = 0; if (camMode !== 'walk') setCamMode('walk');
  if (!TP.on && !AD.on) { EMO.temp = true; adSet(true, 'face'); AD.quiet = true; } toast(EMOTES.find(e => e[0] === k)[1], 900); }
function emoteTick(dt) { if (!EMO.k) return; EMO.t += dt; const moving = TP.spd > 0.4 || TRAVEL.fn;
  if ((EMO.k !== 'sit' && EMO.t > 2.8) || (EMO.k === 'sit' && moving && EMO.t > 0.5) || (EMO.k !== 'sit' && moving)) { EMO.k = null; if (EMO.temp) { EMO.temp = false; AD.quiet = false; adSet(false); } } }
// pose overrides on top of leoPose()
{ const lp0 = leoPose; leoPose = () => { const P = lp0(); if (!EMO.k || TRAVEL.fn) return P; const t = EMO.t, w = Math.min(1, t * 4);
  const arm = (s, rx, rz, el) => { P.sh[s] = { rx: P.sh[s].rx + (rx - P.sh[s].rx) * w, ry: 0, rz: P.sh[s].rz + (rz - P.sh[s].rz) * w }; P.el[s] = P.el[s] + (el - P.el[s]) * w; };
  switch (EMO.k) {
    case 'wave': arm(1, 0.4, 2.5 + Math.sin(t * 11) * 0.28, 0.7); P.headY = 0.1; break;
    case 'cheer': arm(0, 2.9, -0.35, 0.2); arm(1, 2.9, 0.35, 0.2); P.base[1] += Math.abs(Math.sin(t * 7)) * 0.07 * w; P.headX = 0.25; break;
    case 'think': arm(1, 1.25, 0.25, 2.35); arm(0, 0.55, -0.2, 1.4); P.headX = -0.12 * w; P.headY = 0.25 * w; break;
    case 'point': arm(1, 1.55, 0.05, 0.05); P.headY = 0; P.lean = 0.05; break;
    case 'laugh': arm(0, 0.55, -0.1, 1.6); arm(1, 0.55, 0.1, 1.6); P.lean = -0.12 * w + Math.sin(t * 15) * 0.03; P.headX = (0.3 + Math.sin(t * 15) * 0.06) * w; break;
    case 'sit': P.hip = 0.72 - 0.52 * w; P.tx = [1.45 * w, 1.45 * w]; P.kn = [2.4 * w, 2.4 * w]; arm(0, 0.6, -0.1, 0.9); arm(1, 0.6, 0.1, 0.9); break; }
  return P; }; }
addEventListener('keydown', e => { if (!e.shiftKey || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; const m = /^Digit([1-6])$/.exec(e.code); if (m) { e.preventDefault(); e.stopImmediatePropagation(); emote(EMOTES[+m[1] - 1][0]); } }, true);
{ const drop = $('menuDrop'); if (drop) { const row = document.createElement('div'); row.style.cssText = 'grid-column:1/-1;display:flex;gap:4px;flex-wrap:wrap;align-items:center;color:#fff;font:600 12px system-ui;padding:2px';
  row.innerHTML = '<span style="width:100%">Leo emotes (Shift+1…6)</span>'; for (const [k, n] of EMOTES) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n.split(' ')[0]; b.title = n; b.setAttribute('aria-label', n); b.style.flex = '1'; b.onclick = () => emote(k); row.appendChild(b); }
  drop.appendChild(row);
  const sb = document.createElement('button'); sb.id = 'bSeason'; sb.type = 'button'; const NM = { monsoon: '🌧 Monsoon green', harvest: '🌾 Golden harvest', winter: '❄ Misty winter' };
  const sync = () => { sb.innerHTML = `<span class="tx">${NM[S.season] || NM.monsoon}</span><span class="ic">🍂</span>`; }; sync();
  sb.onclick = () => { setSel('season', { monsoon: 'harvest', harvest: 'winter', winter: 'monsoon' }[S.season] || 'monsoon'); sync(); toast('Season: ' + NM[S.season], 1100); }; drop.appendChild(sb); } }
if (typeof TC !== 'undefined' && TC.on && $('tcTop')) { const b = document.createElement('button'); b.id = 'tcEmo'; b.className = 'b sm'; b.type = 'button'; b.setAttribute('aria-label', 'Emotes'); b.textContent = '😊';
  let i = 0; b.onclick = () => { emote(EMOTES[i % EMOTES.length][0]); i++; }; $('tcTop').appendChild(b); }
// ---------- Installable app (PWA) on the GitHub Pages link: home-screen icon, full screen, works offline ----------
const PWA = { prompt: null, ok: location.protocol === 'https:' && !/claude\.(ai|site)|claudeusercontent|anthropic/.test(location.host) };
if (PWA.ok) { const add = (tag, attrs) => { const el = document.createElement(tag); for (const k in attrs) el.setAttribute(k, attrs[k]); document.head.appendChild(el); };
  add('link', { rel: 'manifest', href: 'manifest.webmanifest' }); add('meta', { name: 'theme-color', content: '#1c1410' }); add('link', { rel: 'apple-touch-icon', href: 'icons/icon-192.png' });
  add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }); add('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA.prompt = e; const b = $('bInstall'); if (b) b.hidden = false; }); }
{ const drop = $('menuDrop'); if (drop && PWA.ok && !matchMedia('(display-mode: standalone)').matches) { const b = document.createElement('button'); b.id = 'bInstall'; b.type = 'button'; b.innerHTML = '<span class="tx">📲 Install app</span><span class="ic">📲</span>';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent); b.hidden = !ios;
  b.onclick = () => { if (PWA.prompt) { PWA.prompt.prompt(); PWA.prompt.userChoice.then(r => { if (r.outcome === 'accepted') { toast('Installed — open Leo\'s House from your home screen', 2600); b.hidden = true; } PWA.prompt = null; }); }
    else if (ios) toast('In Safari tap Share, then "Add to Home Screen"', 3500); else toast('Use your browser menu → Install app', 2600); }; drop.appendChild(b); } }
window.__EMO = { emote, EMO, PWA };
