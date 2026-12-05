// ---------- 📓 Leo's invention notebook: sketch, collect parts, build, and see if it works (or backfires) ----------
CAT.biscuit = ['Biscuit', 'Bits', g => g.cyl(0, 0, 0, 0.03, 0.008, 10, [0.78, 0.55, 0.28], M.PAINT), { mass: 0.02 }, false, true];
CAT.mango_i = ['Mango', 'Bits', g => g.ell(0, 0.04, 0, 0.035, 0.045, 0.035, [0.95, 0.65, 0.1], M.SHEET, 9), { mass: 0.2 }, false, true];
CAT.cup_i = ['Paper cup', 'Bits', g => g.cyl(0, 0, 0, 0.03, 0.08, 10, [0.95, 0.94, 0.9], M.PAGE, { r2: 0.04, caps: false }), { mass: 0.02 }, false, true];
const NOTE = { found: new Set(['plank', 'string', 'stick']), log: {} };
try { const s = store.get('note1'); if (s) { s.found.forEach(f => NOTE.found.add(f)); NOTE.log = s.log || {}; } } catch (e) { }
const noteSave = () => { try { store.set('note1', { found: [...NOTE.found], log: NOTE.log }); } catch (e) { } };
// parts are found by picking things up (or placing the matching Tinker part)
const PART_WORDS = { rope: /rope|well bucket/i, bucket: /bucket/i, bamboo: /bamboo|broom/i, wheel: /wheel/i, bell: /bell/i, pot: /pot|kettle/i, cup: /cup|tumbler/i, spring: /spring|pencil/i, fan: /fan/i, net: /net|curtain|scarf/i, paper: /paper|book/i, pipe: /pipe/i, black: /tawa|pan|black/i, pulley: /pulley/i };
function noteSeen(label) { for (const [k, re] of Object.entries(PART_WORDS)) if (re.test(label) && !NOTE.found.has(k)) { NOTE.found.add(k); noteSave(); toast(`📓 Found a part: ${k}`, 1600); } }
// helpers for outcomes
const front = (d = 1.6, up = 0) => { const f = camFwd(), p = camMode === 'walk' ? PL.p : vadd(cam.pos, [0, -1.5, 0]); const x = p[0] + f[0] * d, z = p[2] + f[2] * d; return [x, (camMode === 'walk' ? p[1] : TH(x, z)) + up, z]; };
function fling(k, at, n, sp, up) { const out = []; for (let i = 0; i < n; i++) { const o = spawnObj(k, vadd(at, [rr(-0.1, 0.1), 0.2 + i * 0.01, rr(-0.1, 0.1)]), rr(0, TAU)); o.d.harvest = true; const a = rr(0, TAU); o.body.velocity.set(Math.cos(a) * sp * rr(0.4, 1), up * rr(0.6, 1.2), Math.sin(a) * sp * rr(0.4, 1)); out.push(o); } return out; }
const shake = k => { if (typeof CINE !== 'undefined') CINE.kick = (CINE.kick || 0) + k; cam.pitch += rr(-0.04, 0.04) * k; cam.yaw += rr(-0.04, 0.04) * k; };
const ring = n => { if (!AUD.ctx || !S.sound) return; for (let i = 0; i < n; i++) setTimeout(() => { tone(2350, 0.2, 0.9); tone(4700, 0.08, 0.5); }, i * 180); };
// the inventions: [name, parts, idea, mesh, {works, toowell, backfire}, v2 hint]
const INV = {
  feeder: ['Auto biscuit feeder', ['plank', 'spring', 'bucket'], 'A spring arm flips biscuits into a bowl at feeding time.', g => { g.box(0, 0.15, 0, 0.4, 0.3, 0.3, [0.6, 0.42, 0.24], M.WOOD); g.box(0.15, 0.35, 0, 0.5, 0.03, 0.06, [0.5, 0.5, 0.52], M.METAL, { rz: 0.5 }); g.cyl(0.5, 0, 0, 0.12, 0.06, 14, [0.7, 0.2, 0.15], M.PAINT, { r2: 0.14 }); },
    { works: p => { fling('biscuit', vadd(p, [0.5, 0.3, 0]), 4, 0.4, 1.5); return 'Four biscuits land neatly in the bowl.'; }, toowell: p => { fling('biscuit', vadd(p, [0, 0.4, 0]), 26, 4, 5); shake(1); return 'BISCUITS EVERYWHERE. The spring was far too strong.'; }, backfire: p => { fling('biscuit', vadd(p, [0, 0.4, 0]), 6, 1, 7); shake(2); return 'It flipped the biscuits straight up… and onto Leo.'; } }, 'Use a softer spring, or a shorter arm.'],
  lift: ['Bucket elevator (well)', ['rope', 'bucket', 'pulley'], 'Wind a crank and the bucket rises on its own.', g => { g.cyl(0, 0, 0, 0.05, 1.6, 8, [0.4, 0.3, 0.2], M.WOOD); g.cyl(0, 1.6, 0, 0.12, 0.05, 12, [0.5, 0.5, 0.52], M.METAL, { rx: PI / 2 }); },
    { works: p => { if (typeof toggleWell === 'function') toggleWell(); return 'The bucket glides up, full and steady.'; }, toowell: p => { if (typeof toggleWell === 'function') toggleWell(); fling('biscuit', vadd(p, [0, 1.5, 0]), 0, 0, 0); shake(0.6); return 'It came up so fast the water splashed everywhere.'; }, backfire: p => { shake(1); return 'The rope slipped and the bucket dropped back with a SPLOOSH.'; } }, 'Add a ratchet (a wedge) so it can\'t slip back.'],
  picker: ['Mango picker', ['bamboo', 'net'], 'A long bamboo pole with a little net pocket.', g => { g.cyl(0, 0, 0, 0.025, 2.6, 6, [0.62, 0.56, 0.3], M.BAMBOO, { rz: 0.4 }); g.ell(-1, 2.45, 0, 0.1, 0.1, 0.1, [0.85, 0.82, 0.7], M.SHEET, 8); },
    { works: p => { fling('mango_i', vadd(p, [0, 1.2, 0]), 3, 0.3, 0.5); return 'Three ripe mangoes, caught gently.'; }, toowell: p => { fling('mango_i', vadd(p, [0, 3, 0]), 18, 1.5, 0.5); shake(0.8); return 'Every mango on the tree came down at once.'; }, backfire: p => { fling('mango_i', vadd(p, [0, 3, 0]), 2, 0.2, 0); return 'It knocked down… one unripe mango. And a leaf.'; } }, 'Make the pocket deeper and twist gently.'],
  rainbell: ['Rain alarm', ['bell', 'cup', 'string'], 'A cup fills with rain, tips, and rings the bell.', g => { g.cyl(0, 0, 0, 0.03, 0.8, 6, [0.5, 0.4, 0.25], M.WOOD); g.cyl(0.1, 0.8, 0, 0.05, 0.1, 10, [0.95, 0.94, 0.9], M.PAGE, { caps: false }); g.cyl(-0.1, 0.65, 0, 0.05, 0.07, 12, [0.85, 0.7, 0.25], M.METAL, { r2: 0.02 }); },
    { works: p => { if (L.rain > 0.3) { ring(4); return 'Ding ding! It\'s raining — it works.'; } ring(1); return 'It rings when tested with a splash of water. Waiting for rain.'; }, toowell: p => { ring(14); return 'It rings for every single drop. All night.'; }, backfire: p => { return 'The cup filled… and stayed full. No ring.'; } }, 'A lighter cup tips sooner.'],
  netdoor: ['Mosquito-net door', ['net', 'stick'], 'A net curtain on a stick frame that swings shut by itself.', g => { g.box(0, 1, 0, 0.9, 2, 0.03, [0.85, 0.85, 0.82], M.CURTAIN); },
    { works: () => 'It swings shut behind you. No mosquitoes!', toowell: () => { shake(0.5); return 'It swings shut so hard it slapped Leo on the way in.'; }, backfire: () => 'It got stuck open. The mosquitoes say thank you.' }, 'Use a lighter weight to close it.'],
  shower: ['Bamboo shower', ['bamboo', 'pot', 'pipe'], 'A pot on a post feeds a bamboo pipe with holes.', g => { g.cyl(0, 0, 0, 0.04, 2.1, 6, [0.62, 0.56, 0.3], M.BAMBOO); g.cyl(0, 2.1, 0, 0.18, 0.3, 14, C.clay, M.CLAY); g.cyl(0, 2.05, 0, 0.03, 0.5, 6, [0.62, 0.56, 0.3], M.BAMBOO, { rz: PI / 2 }); },
    { works: p => { for (let i = 0; i < 40; i++) POWER.spray.push({ p: vadd(p, [rr(0, 0.5), 2, rr(-0.05, 0.05)]), v: [0, -0.5, 0], t: rr(0, 0.3) }); return 'A gentle rain-shower. Lovely.'; }, toowell: p => { for (let i = 0; i < 160; i++) POWER.spray.push({ p: vadd(p, [rr(0, 0.5), 2, 0]), v: [rr(-2, 2), rr(0, 2), rr(-2, 2)], t: 0 }); return 'Waterfall mode. The whole yard is wet.'; }, backfire: () => 'The holes were too small. Drip… drip… drip.' }, 'Make the holes a little bigger.'],
  heater: ['Solar water heater', ['pot', 'black'], 'Black pots in the sun warm the water by afternoon.', g => { for (let i = 0; i < 3; i++) g.cyl(i * 0.4 - 0.4, 0, 0, 0.15, 0.25, 12, [0.08, 0.08, 0.09], M.CLAY); },
    { works: () => L.day > 0.4 ? 'Warm water by afternoon — 42°C!' : 'Not much sun now. Try again in daytime.', toowell: () => 'Too hot to touch! Leo needs a cloth to lift it.', backfire: () => 'A cloud came over. Still cold.' }, 'Put a glass lid on to keep the heat in.'],
  phone: ['Paper-cup phone', ['cup', 'string'], 'Two cups and a tight string: talk across the yard.', g => { g.cyl(0, 0, 0, 0.03, 0.08, 10, [0.95, 0.94, 0.9], M.PAGE, { r2: 0.04 }); g.cyl(2, 0, 0, 0.03, 0.08, 10, [0.95, 0.94, 0.9], M.PAGE, { r2: 0.04 }); g.box(1, 0.04, 0, 2, 0.004, 0.004, [0.8, 0.75, 0.6], M.PAINT); },
    { works: () => { tone(420, 0.15, 0.4); return '"Hello? Can you hear me?" — Crystal clear.'; }, toowell: () => { tone(420, 0.4, 0.8); return 'So loud the cups buzz in your ear.'; }, backfire: () => 'The string was loose. Only muffled mumbling.' }, 'Keep the string tight and straight.'],
  sprinkler: ['Garden sprinkler', ['pipe', 'wheel'], 'Water spins a little wheel that swings the spray around.', g => { g.cyl(0, 0, 0, 0.02, 0.5, 6, [0.5, 0.5, 0.52], M.METAL); g.cyl(0, 0.5, 0, 0.03, 0.6, 6, [0.62, 0.56, 0.3], M.BAMBOO, { rz: PI / 2 }); },
    { works: p => { waterSlots(p[0], p[2], 6); return 'The whole garden bed gets a gentle drink.'; }, toowell: p => { waterSlots(p[0], p[2], 12); for (let i = 0; i < 120; i++) POWER.spray.push({ p: vadd(p, [0, 0.5, 0]), v: [rr(-3, 3), rr(1, 3), rr(-3, 3)], t: 0 }); return 'It watered the garden, the path and Leo.'; }, backfire: () => 'It spun once and fell over.' }, 'A heavier base keeps it standing.'],
  scratcher: ['Back-scratcher', ['stick', 'spring'], 'A springy stick with a tiny rake for the hard-to-reach itch.', g => { g.cyl(0, 0, 0, 0.012, 0.6, 6, [0.6, 0.45, 0.25], M.WOOD); g.box(0, 0.6, 0, 0.08, 0.02, 0.02, [0.6, 0.45, 0.25], M.WOOD); },
    { works: () => 'Ahhh. Perfect.', toowell: () => 'Too springy — it boinged out of Leo\'s hand.', backfire: () => 'It found every itch except the one that itched.' }, 'Bend the rake a little more.'],
  kitereel: ['Kite reel', ['paper', 'stick', 'string'], 'A paper kite and a reel that lets out string smoothly.', g => { g.cyl(0, 0, 0, 0.06, 0.1, 12, [0.6, 0.45, 0.25], M.WOOD, { rx: PI / 2 }); },
    { works: () => { KITE.on = true; KITE.h = 0; return 'The kite climbs into the wind!'; }, toowell: () => { KITE.on = true; KITE.h = 0; KITE.wild = true; return 'Up, up… it\'s pulling Leo along!'; }, backfire: () => 'Nose-dive. The kite needs a tail.' }, 'Add a longer tail for balance.'],
  fanpull: ['Lazy fan pull-string', ['string', 'fan'], 'A string from the bed to the fan switch. No getting up!', g => { g.box(0, 0.02, 0, 0.04, 0.04, 0.04, [0.5, 0.5, 0.52], M.METAL); },
    { works: () => 'Tug… whirr. The fan comes on without leaving the bed.', toowell: () => 'It pulled the whole switch off the wall.', backfire: () => 'The string tangled in the fan. Oops.' }, 'Run the string through a hook first.'],
};
INV.picker[1] = ['bamboo', 'net']; INV.scratcher[1] = ['stick', 'spring'];
// a flying kite with its string (from the kite reel)
const KITE = { on: false, h: 0, wild: false };
const kiteMesh = (() => { const g = new GB(); g.quad([0, 0.5, 0], [0.35, 0, 0], [0, -0.6, 0], [-0.35, 0, 0], [0.85, 0.2, 0.2], M.PAINT); for (let i = 0; i < 6; i++) g.box(0, -0.7 - i * 0.18, 0, 0.08, 0.03, 0.01, [0.95, 0.85, 0.2], M.PAINT); return buildMesh(gl, g); })();
const kM = m4();
EXTRA_DRAW.push((prog, shadow) => { if (!KITE.on) return; const t = performance.now() / 1000, w = 0.3 + (WIND.now || S.wind);
  KITE.h = Math.min(18 * w + 6, KITE.h + 0.04); const base = camMode === 'walk' ? vadd(PL.p, [0, 1.2, 0]) : vadd(cam.pos, [0, -0.4, 0]), f = camFwd();
  const p = vadd(base, [f[0] * KITE.h * 0.8 + Math.sin(t * 1.3) * 1.5, KITE.h + Math.sin(t * 2.1) * 0.8, f[2] * KITE.h * 0.8 + Math.cos(t * 1.1) * 1.5]);
  m4trs(kM, p, new CQ().setFromEuler(0.3 * Math.sin(t * 2), Math.atan2(f[0], f[2]), 0.3 * Math.sin(t * 1.7)), [1, 1, 1], [0, 0, 0]); drawMesh(prog, kiteMesh, kM);
  m4seg(kM, base, p, 0.004); drawMesh(prog, strMesh, kM); if (KITE.wild && camMode === 'walk') { PL.p[0] += f[0] * 0.01; PL.p[2] += f[2] * 0.01; } });
addEventListener('keydown', e => { if (e.key === 'Escape' && KITE.on) { KITE.on = false; KITE.wild = false; } });
// build one and try it
function invent(k) {
  const [name, parts, , mesh, out, hint] = INV[k], miss = parts.filter(p => !NOTE.found.has(p));
  if (miss.length) { toast('Still need: ' + miss.join(', '), 1800); return; }
  noteOpen(false); if (REEL.on) REEL.start(); const key = 'inv_' + k; if (!CAT[key]) CAT[key] = [name, 'Inventions', mesh, { mass: 4 }];
  const p = front(1.8), o = spawnObj(key, p, -cam.yaw); o.d.harvest = true; toast(`🔧 Building the ${name.toLowerCase()}…`, 1400); sndHit(1.4, 'wood', 'build');
  const tries = (NOTE.log[k] && NOTE.log[k].tries) || 0, r = Math.random(), win = Math.min(0.9, 0.4 + tries * 0.2);
  const res = r < win ? 'works' : r < win + (1 - win) * 0.5 ? 'toowell' : 'backfire';
  setTimeout(() => { const msg = out[res](p); NOTE.log[k] = { tries: tries + 1, res, msg, hint }; noteSave(); toast((res === 'works' ? '✅ ' : res === 'toowell' ? '😮 ' : '💥 ') + msg + (res !== 'works' ? '  ·  Version 2 idea: ' + hint : ''), 4200);
    if (typeof REEL !== 'undefined' && REEL.on) REEL.mark(res); }, 1800);
}
// ---- the notebook page ----
const nb = document.createElement('div'); nb.id = 'notebook'; nb.hidden = true;
nb.style.cssText = 'position:fixed;inset:max(56px,env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) max(10px,env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));z-index:9;overflow:auto;background:#f3ead2 repeating-linear-gradient(#f3ead2 0 27px,#c9d6e3 27px 28px);color:#2a2a3a;border-radius:10px;padding:16px 18px 16px 46px;box-shadow:0 12px 40px rgba(0,0,0,.5);font:16px/1.75 "Segoe Print","Bradley Hand","Comic Sans MS",cursive';
document.body.appendChild(nb);
function noteRender() {
  nb.innerHTML = '<div style="position:absolute;left:30px;top:0;bottom:0;border-left:2px solid #e0a0a0"></div><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:22px">Leo\'s Invention Notebook</b><span><button type="button" id="nbR"></button> <button type="button" id="nbX">✕ Close</button></span></div><div style="font-size:13px;opacity:.75">Parts found: ' + [...NOTE.found].join(', ') + '</div><div id="nbList" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:8px"></div>';
  const list = nb.querySelector('#nbList');
  for (const [k, [name, parts, idea]] of Object.entries(INV)) { const lg = NOTE.log[k], d = document.createElement('div'); d.style.cssText = 'border:1.5px dashed #7a7a9a;border-radius:8px;padding:8px 10px;background:rgba(255,255,255,.35)';
    const st = !lg ? '✏️ not tried yet' : lg.res === 'works' ? '✅ working' : lg.res === 'toowell' ? '😮 works too well' : '💥 failed';
    d.innerHTML = `<b></b><div style="font-size:13px"></div><div style="font-size:13px;margin:4px 0"></div><div style="font-size:13px"></div><button type="button" style="margin-top:4px">🔧 Build it</button>`;
    d.children[0].textContent = name; d.children[1].textContent = idea; d.children[2].textContent = parts.map(p => (NOTE.found.has(p) ? '☑ ' : '☐ ') + p).join('   ');
    d.children[3].textContent = st + (lg ? ` (tries: ${lg.tries})` : '') + (lg && lg.res !== 'works' ? ` · v2: ${lg.hint}` : ''); d.children[4].onclick = () => invent(k); list.appendChild(d); }
  nb.querySelector('#nbX').onclick = () => noteOpen(false); const rb = nb.querySelector('#nbR'); rb.textContent = REEL.on ? '🎥 Reels: on' : '🎥 Reels: off'; rb.onclick = () => { REEL.on = !REEL.on; noteRender(); };
}
function noteOpen(on) { nb.hidden = !on; if (on) noteRender(); }
$('bNote').onclick = () => noteOpen(nb.hidden);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey) return; if (e.key.toLowerCase() === 'j') noteOpen(nb.hidden); });
