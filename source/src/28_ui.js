// ---------- one ☰ Menu button holds every toggle; everything hides while filming ----------
{ const bar = $('bar'), brand = bar.querySelector('.brand');
  const drop = document.createElement('div'); drop.id = 'menuDrop'; drop.hidden = true; drop.setAttribute('role', 'menu');
  for (const el of [...bar.children]) if (el !== brand) drop.appendChild(el);
  const list = document.createElement('button'); list.id = 'bList'; list.type = 'button'; list.innerHTML = '<span class="tx">📝 Today\'s list</span><span class="ic" aria-hidden="true">📝</span>';
  list.onclick = () => { const c = $('chores'); if (c) { c.hidden = !c.hidden; list.classList.toggle('on', !c.hidden); } };
  drop.appendChild(list);
  const mb = document.createElement('button'); mb.id = 'bMenu'; mb.type = 'button'; mb.setAttribute('aria-label', 'Menu'); mb.setAttribute('aria-expanded', 'false'); mb.textContent = '☰ Menu';
  const setOpen = o => { drop.hidden = !o; mb.classList.toggle('on', o); mb.setAttribute('aria-expanded', String(o)); };
  mb.onclick = e => { e.stopPropagation(); setOpen(drop.hidden); };
  drop.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('.seg')) setTimeout(() => setOpen(false), 120); });
  addEventListener('pointerdown', e => { if (!drop.hidden && !e.target.closest('#menuDrop') && !e.target.closest('#bMenu')) setOpen(false); }, true);
  bar.appendChild(mb); bar.appendChild(drop);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drop.hidden) setOpen(false); });
  const st = document.createElement('style'); st.textContent = `
#bMenu { margin-left: auto; font-weight: 600; }
#menuDrop { position: absolute; top: calc(100% + 4px); right: max(10px, env(safe-area-inset-right, 0px)); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; padding: 10px;
  width: min(380px, calc(100vw - 20px)); max-height: calc(100vh - 80px); overflow: auto; background: rgba(28, 22, 18, .92); border-radius: 14px; box-shadow: 0 8px 28px rgba(0,0,0,.45); z-index: 9; }
#menuDrop[hidden] { display: none !important; }
#menuDrop > * { min-width: 0; } #menuDrop .seg { grid-column: 1 / -1; display: flex; } #menuDrop .seg button { flex: 1; }
#menuDrop button { justify-content: flex-start; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#menuDrop .tx { display: inline !important; } #menuDrop .ic { display: none !important; } #menuDrop #bSound { display: block !important; }
body.filming #app > *:not(#stage):not(#toast), body.filming > *:not(#app):not(#subs):not(script):not(style) { visibility: hidden !important; }
body.filming #guides, body.filming #safeA { visibility: hidden !important; }`;
  document.head.appendChild(st); }
// filming = recording, rendering, playing camera shots or a storyboard
const FILMUI = { on: false };
function filmUiTick() { const on = !!(recorder || CINE.busy || CINE.play || CINE.queue || (typeof STORY !== 'undefined' && STORY.run));
  if (on !== FILMUI.on) { FILMUI.on = on; document.body.classList.toggle('filming', on); if (on) toast('Esc stops', 1200); } }
addEventListener('keydown', e => { if (e.key !== 'Escape' || !FILMUI.on) return; try { if (recorder && recorder.state !== 'inactive') recorder.stop(); } catch (er) { } cineStop(); if (typeof STORY !== 'undefined') STORY.run = null; });
