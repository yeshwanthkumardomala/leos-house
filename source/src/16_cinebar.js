// ---------- 🎬 Cinematic: one tap for a film look, with camera moves and record right on screen ----------
const CINEK = [['bars', '2.39'], ['grade', 'film'], ['fstop', '2.8'], ['focusMode', 'auto'], ['shake', 'off']];
let cineOn = false, cinePrev = null;
const cineBar = document.createElement('div'); cineBar.id = 'cineBar'; cineBar.hidden = true;
cineBar.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:8;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:calc(100vw - 24px);padding:8px;border-radius:14px;background:rgba(20,16,12,.78);backdrop-filter:blur(6px)';
const CB = [['dolly', 'Dolly in'], ['orbit', 'Orbit'], ['craneUp', 'Crane up'], ['push', 'Push-in'], ['reveal', 'Reveal'], ['drone', 'Drone']];
for (const [m, t] of CB) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => quickMove(m); cineBar.appendChild(b); }
const mk = (t, f, st) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; if (st) b.style.cssText = st; cineBar.appendChild(b); return b; };
mk('● Record', () => $('bRec').click(), 'color:#ff8a7a');
mk('🎞 Render video', () => $('bRender').click());
mk('📸 Still', () => $('bShot').click());
mk('✕', () => setCinematic(false));
document.body.appendChild(cineBar);
function setSel(id, v) { const el = $(id); if (!el) return; el.value = v; el.dispatchEvent(new Event('change')); }
function setCinematic(on) {
  if (on === cineOn) return; cineOn = on;
  if (on) { cinePrev = { mblur: S.mblur }; for (const [k] of CINEK) cinePrev[k] = S[k]; for (const [k, v] of CINEK) setSel(k, v); $('mblur').checked = true; $('mblur').dispatchEvent(new Event('change')); }
  else if (cinePrev) { for (const [k] of CINEK) setSel(k, cinePrev[k]); $('mblur').checked = !!cinePrev.mblur; $('mblur').dispatchEvent(new Event('change')); }
  cineBar.hidden = !on; $('bCine').classList.toggle('on', on); toast(on ? '🎬 Cinematic: film frame, film colour, soft focus. Pick a move or Record.' : 'Cinematic off', 2600);
}
$('bCine').onclick = () => setCinematic(!cineOn);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.ctrlKey || e.metaKey) return; if (e.key.toLowerCase() === 'n') setCinematic(!cineOn); });
