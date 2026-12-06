// ---------- Episodes: one-click setups for each video, plus title and end cards in renders ----------
const EPISODES = [
  { name: 'Monsoon morning', time: 7.2, weather: 'rain', season: 'monsoon', place: 'courtyard', shot: 'wide' },
  { name: 'Garden chores', time: 9.4, weather: 'clear', season: 'monsoon', place: 'o_garden', shot: 'track' },
  { name: 'Fixing the bike', time: 15.4, weather: 'haze', season: 'monsoon', place: 'o_shed', shot: 'low' },
  { name: 'Golden evening at the banyan', time: 17.3, weather: 'clear', season: 'harvest', place: 'o_banyan', shot: 'drone' },
  { name: 'Misty winter dawn', time: 6.5, weather: 'fog', season: 'winter', place: 'o_yard', shot: 'establish' },
  { name: 'Night lamps', time: 20.2, weather: 'clear', season: 'monsoon', place: 'courtyard', shot: 'face' }];
const EP = { cur: null };
if (S.cardTitle == null) { S.cardTitle = "Leo's House"; S.cardChannel = ''; S.cardOn = true; S.endOn = true; }
function epPlay(e) { EP.cur = e; S.cardTitle = e.name; setTime(e.time); setSel('weather', e.weather); setSel('season', e.season); if (S.style !== 'arcane') setStyle('arcane', true);
  const sh = SHOTS[e.place]; if (sh) { const v = sh.v(); setCamMode('walk'); const p = v.pos, d = [Math.sin(v.yaw), 0, -Math.cos(v.yaw)], q = sh.walk ? p : vadd(p, vsc(d, 3));
    walkTo([q[0], (sh.walk ? p[1] - 1.55 : TH(q[0], q[2])) + 1.7, q[2]]); cam.yaw = v.yaw; cam.pitch = 0; TP.bodyYaw = v.yaw; }
  saveSettings(); epClose(); setTimeout(() => adSet(true, null), 300); setTimeout(() => { if (AD.on && e.shot) adCut(e.shot); }, 700); toast('🎞 ' + e.name, 1500); }
function epClose() { const p = $('epPanel'); if (p) p.hidden = true; }
function epOpen() { let p = $('epPanel'); if (!p) { p = document.createElement('div'); p.id = 'epPanel'; document.body.appendChild(p);
    const st = document.createElement('style'); st.textContent = `#epPanel { position: fixed; z-index: 20; left: 50%; top: 50%; transform: translate(-50%,-50%); width: min(440px, calc(100vw - 24px)); max-height: calc(100vh - 40px); overflow: auto; background: rgba(28,22,18,.96); color: #fff; border-radius: 16px; padding: 16px; box-shadow: 0 12px 40px rgba(0,0,0,.5); font: 14px system-ui, sans-serif; }
#epPanel h3 { margin: 0 0 10px; font-size: 17px; } #epPanel .ep { display: flex; gap: 8px; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,.06); margin-bottom: 6px; }
#epPanel .ep small { opacity: .7; display: block; } #epPanel button { border: 1px solid rgba(255,255,255,.3); background: rgba(240,168,64,.85); color: #1b120b; font-weight: 700; border-radius: 9px; padding: 7px 12px; cursor: pointer; }
#epPanel .ghost { background: transparent; color: #fff; } #epPanel label { display: flex; align-items: center; gap: 8px; margin: 6px 0; } #epPanel input[type=text] { flex: 1; min-width: 0; padding: 6px 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,.3); background: rgba(0,0,0,.3); color: #fff; }
#epPanel .row { display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; }`; document.head.appendChild(st); }
  p.innerHTML = '<h3>🎞 Episodes</h3><div id="epList"></div><h3 style="margin-top:14px">Title and end cards (in renders)</h3>' +
    '<label>Title <input id="epTitle" type="text" maxlength="60"></label><label>Channel <input id="epChan" type="text" maxlength="40" placeholder="your channel name"></label>' +
    '<label><input id="epCardOn" type="checkbox"> Title card for the first 2.5 s</label><label><input id="epEndOn" type="checkbox"> End card for the last 3 s</label>' +
    '<p style="opacity:.7;margin:6px 0 0">Render from 🎬 Cinematic → Render. Episodes start the auto director; press I to stop it.</p><div class="row"><button class="ghost" type="button" id="epX">Close</button></div>';
  const list = $('epList'); for (const e of EPISODES) { const r = document.createElement('div'); r.className = 'ep'; const t = document.createElement('div'); t.textContent = e.name;
    const sm = document.createElement('small'); sm.textContent = `${Math.floor(e.time)}:${String(Math.round(e.time % 1 * 60)).padStart(2, '0')} · ${e.weather} · ${e.season}`; t.appendChild(sm);
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '▶ Play'; b.onclick = () => epPlay(e); r.append(t, b); list.appendChild(r); }
  $('epTitle').value = S.cardTitle || ''; $('epChan').value = S.cardChannel || ''; $('epCardOn').checked = !!S.cardOn; $('epEndOn').checked = !!S.endOn;
  $('epTitle').oninput = e => { S.cardTitle = e.target.value; saveSettings(); }; $('epChan').oninput = e => { S.cardChannel = e.target.value; saveSettings(); };
  $('epCardOn').onchange = e => { S.cardOn = e.target.checked; saveSettings(); }; $('epEndOn').onchange = e => { S.endOn = e.target.checked; saveSettings(); };
  $('epX').onclick = epClose; p.hidden = false; }
{ const drop = $('menuDrop'); if (drop) { const b = document.createElement('button'); b.id = 'bEp'; b.type = 'button'; b.innerHTML = '<span class="tx">🎞 Episodes</span><span class="ic">🎞</span>'; b.onclick = () => setTimeout(epOpen, 130); drop.appendChild(b); } }
// title / end cards drawn over rendered frames (not over the live screen)
const cardCv = document.createElement('canvas'), cardCtx = cardCv.getContext('2d');
{ const fs0 = frameSource; frameSource = () => { const src = fs0(); if (!CINE.busy || !REND.n) return src; const tS = REND.i / REND.fps, endS = (REND.n - REND.i) / REND.fps;
    const titleA = S.cardOn && S.cardTitle ? (tS < 2.5 ? Math.min(1, (2.5 - tS) / 0.6, tS / 0.25 + 0.4) : 0) : 0, endA = S.endOn ? (endS < 3 ? Math.min(1, (3 - endS) / 0.5) : 0) : 0;
    if (!titleA && !endA) return src; const W = canvas.width, H = canvas.height; if (cardCv.width !== W || cardCv.height !== H) { cardCv.width = W; cardCv.height = H; }
    const c = cardCtx; c.drawImage(src, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (titleA) { c.globalAlpha = titleA * 0.55; const g = c.createLinearGradient(0, H * 0.45, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,6,4,.95)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.globalAlpha = titleA; c.fillStyle = '#fff4e2'; c.font = `700 ${Math.round(H * 0.085)}px Georgia, serif`; c.fillText(S.cardTitle, W / 2, H * 0.72);
      c.fillStyle = '#f0b860'; c.font = `600 ${Math.round(H * 0.032)}px system-ui, sans-serif`; c.fillText(S.cardChannel ? 'Leo & Teo · ' + S.cardChannel : 'Leo & Teo', W / 2, H * 0.81); }
    if (endA) { c.globalAlpha = endA * 0.8; c.fillStyle = 'rgba(12,8,6,1)'; c.fillRect(0, 0, W, H); c.globalAlpha = endA; c.fillStyle = '#fff4e2'; c.font = `700 ${Math.round(H * 0.07)}px Georgia, serif`; c.fillText('Thanks for watching', W / 2, H * 0.42);
      c.fillStyle = '#f0b860'; c.font = `600 ${Math.round(H * 0.04)}px system-ui, sans-serif`; c.fillText(S.cardChannel ? 'Subscribe to ' + S.cardChannel + ' for more Leo & Teo' : 'Subscribe for more Leo & Teo', W / 2, H * 0.56); }
    c.globalAlpha = 1; return cardCv; }; }
window.__EP = { EPISODES, epPlay, epOpen };
