// ---------- things that work: lamps, the tap, curtains, books, lids, the stove and cooking ----------
// Carry something and tap something else to use one on the other (rice → pot, pot → stove, log → stove, match → stove, plate → pot).
// In Move things, dropping one thing into or onto another does the same.
const KW = { stove: byName.k_stove, tap: byName.k_tap, sink: byName.k_counterA, fire: byName.l_fire };
const STOVE = { fuel: 0, lit: false, burn: 0, heat: 0 };
const TAP = { on: false };
const SOURCES = new Set(['k_water1', 'k_water2', 'o_pot0', 'o_pot1']);
const CONTS = objs.filter(o => o.d.cont);
const LIDS = objs.filter(o => o.d.lidOf);
for (const o of CONTS) o.c = { water: 0, items: {}, temp: 25, cook: 0, burnt: 0, dish: null, food: null };
for (const o of objs) if (o.lamp) o.off = false;
KW.stove.off = true;
const DISH = {
  rice: { need: ['rice'], col: [0.92, 0.9, 0.82], name: 'Rice', t: 45 },
  curry: { need: ['veg', 'spice'], col: [0.72, 0.34, 0.08], name: 'Vegetable curry', t: 50 },
  chai: { need: ['tea', 'milk'], col: [0.62, 0.42, 0.24], name: 'Chai', t: 30 },
  water: { need: [], col: [0.3, 0.36, 0.36], name: 'Hot water', t: 20 },
  idli: { col: [0.95, 0.94, 0.9], name: 'Idli', t: 40 }, milk: { col: [0.96, 0.95, 0.9], name: 'Hot milk', t: 14 },
  dosa: { col: [0.84, 0.55, 0.2], name: 'Dosa' }, chutney: { col: [0.82, 0.86, 0.7], name: 'Coconut chutney' }, grated: { col: [0.96, 0.95, 0.92], name: 'Grated coconut' },
  coffee: { col: [0.6, 0.42, 0.27], name: 'Filter coffee' }, decoction: { col: [0.22, 0.12, 0.07], name: 'Coffee decoction', t: 20 }
};
const INGR_OF = o => o.d.ingr || (o.label === 'Vegetable basket' ? 'veg' : o.label === 'Spice jar' ? 'spice' : o.label === 'Mango' ? 'mango' : o.label === 'Coconut' ? 'coconut' : o.c && o.c.food === 'grated' ? 'coconut' : null);
const AMMI = { coconut: 0, rolls: 0 };
const isBook = o => o && o.label === 'Book' && o.kind === 'floor';
function burners() { return [-0.3, 0.3].map(x => worldPt(KW.stove, [x, 0.81, 0.05])); }
function onBurner(o) { if (!STOVE.lit) return false; const b = o.body.position, bottom = b.y - (o.com[1] - o.min[1]); return burners().some(p => Math.hypot(b.x - p[0], b.z - p[2]) < 0.2 && Math.abs(bottom - p[1]) < 0.08); }
function contTop(o) { return worldPt(o, [0, o.d.cont.h, 0]); }
function hasLid(o) { return LIDS.some(l => l.d.lidOf === o.name && vlen(vsub(worldPt(l, [0, 0, 0]), contTop(o))) < 0.06); }
function wellFull() { const b = byName.wellbucket; return b && b.body.position.y < WELL.water + 0.3; }
function isSource(o) { return SOURCES.has(o.name) || (o.name === 'wellbucket' && (o.full || wellFull())); }
function whatCooks(c) {
  const it = c.items; if (c.water < 0.05) return null;
  if (it.tea && it.milk) return 'chai'; if (it.veg && it.spice) return 'curry'; if (it.rice) return 'rice'; if (it.batter) return 'idli'; if (it.milk && Object.keys(it).length === 1) return 'milk'; if (!Object.keys(it).length) return 'water'; return null;
}
const say = m => toast(m, 1600);

// ---- using one thing on another ----
function useOn(X, Y) {
  if (!X || !Y || X === Y) return false;
  const ingr = INGR_OF(X), N = Y.name;
  // dosa on the tawa: batter on a hot tawa, flip with the turner, serve on a plate
  if (N === 'k_tawa') { const c = Y.c;
    if (X.name === 'k_batter') { if (c.temp < 120) { say('Heat the tawa on the stove first'); return true; } if (c.dosa) { say('There is already a dosa on'); return true; } c.dosa = { cook: 0, cook2: 0, flipped: false }; sndHit(0.3, 'soft', 'sizzle'); say('Batter spreads into a dosa'); return true; }
    if (X.name === 'k_turner') { if (!c.dosa) { say('Nothing to flip'); return true; } if (c.dosa.cook < 0.5) { say('Not yet, let it brown'); return true; } c.dosa.flipped = true; sndHit(0.4, 'soft', 'flip'); say('Flipped'); return true; }
    if (X.d.cont && X.d.cont.plate && c.dosa) { if (c.dosa.flipped && c.dosa.cook2 >= 0.7 || c.dosa.cook > 2) { X.c.food = c.dosa.cook > 2.6 || c.dosa.cook2 > 2.2 ? 'burnt' : 'dosa'; c.dosa = null; say('Dosa on the plate'); } else say('Not ready yet'); return true; }
  }
  // grinding stone: coconut in, then tap the stone (or use the roller on it) to grind chutney into the bowl
  if (N === 'k_ammi') { if (ingr === 'coconut') { AMMI.coconut = 1; if (X.c && X.c.food === 'grated') X.c.food = null; else if (X.label === 'Coconut') hideObj(X); say('Coconut on the stone · tap it to grind'); return true; }
    if (X.name === 'k_roller') { grindAmmi(); return true; } }
  if (N === 'k_scraper' && X.label === 'Coconut') { hideObj(X); byName.k_cocobowl.c.food = 'grated'; sndHit(0.5, 'wood', 'scrape'); say('Scraped into the bowl'); return true; }
  // filter coffee: powder in, hot water in, wait, then pour into a tumbler
  if (N === 'k_cfilter') { const c = Y.c;
    if (ingr === 'coffee') { c.items.coffee = 1; say('Coffee powder in the filter'); return true; }
    if (X.d.cont && X.d.cont.cook && X.c.water > 0.2) { if (X.c.temp < 85) { say('The water needs to be hot'); return true; } if (!c.items.coffee) { say('Put coffee powder in first'); return true; } c.water = 1; X.c.water -= 0.3; say('Decoction dripping…'); return true; }
    if (X.d.cont && X.d.cont.cup) { if (c.dish !== 'decoction') { say('The decoction is not ready'); return true; } X.c.food = 'coffee'; c.dish = null; c.water = 0; c.items = {}; c.cook = 0; say('Filter coffee'); return true; }
  }
  // washing up under the running tap
  if ((Y === KW.sink || Y === KW.tap) && X.d.cont && (X.c.dirty || X.c.food)) { if (!TAP.on) { say('Turn the tap on'); return true; } X.c.dirty = false; X.c.food = null; X.c.water = 0; X.c.items = {}; X.c.dish = null; X.c.cook = 0; X.c.burnt = 0; sndHit(0.3, 'soft', 'wash'); say('Washed'); return true; }
  // fuel and fire
  if (Y === KW.stove && X.label === 'Firewood') { if (STOVE.fuel >= 3) { say('The stove is full of wood'); return true; } hideObj(X); STOVE.fuel++; if (STOVE.lit) STOVE.burn = Math.max(STOVE.burn, 1); sndHit(1.2, 'wood', X.name); say(STOVE.lit ? 'More wood on the fire' : 'Wood in the stove · now light it'); return true; }
  if (X.name === 'k_match' && (Y === KW.stove || Y === KW.fire || Y.lamp)) {
    if (Y === KW.stove) { if (!STOVE.fuel) { say('Put firewood in first'); return true; } STOVE.lit = true; STOVE.burn = 1; KW.stove.off = false; sndHit(0.6, 'wood', 'match'); say('The stove is lit'); return true; }
    Y.off = false; say('Lit'); return true;
  }
  if (Y === KW.stove && X.d.cont && X.d.cont.cook) { // set the pot on a free burner
    const free = burners().find(p => !CONTS.some(c => c !== X && Math.hypot(c.body.position.x - p[0], c.body.position.z - p[2]) < 0.15)) || burners()[0];
    grabEnd(); placeBody(X, [free[0], free[1] + 0.005, free[2]], qFromYaw(0)); $('bThrow').hidden = true; sndHit(0.8, 'clink', X.name); return 'placed';
  }
  // water
  if (X.d.cont && !X.d.cont.plate && (isSource(Y) || (Y === KW.sink && TAP.on) || Y === KW.tap && TAP.on)) { X.c.water = 1; X.c.temp = 25; say('Filled with water'); return true; }
  if (X.name === 'o_can' && (Y.name === 'wellbucket' && (Y.full || wellFull()) || isSource(Y) || ((Y === KW.sink || Y === KW.tap) && TAP.on))) { if (Y.name === 'wellbucket') Y.full = false; canFill(Y.name === 'wellbucket' ? 'well bucket' : Y === KW.tap || Y === KW.sink ? 'tap' : 'water pot'); return true; }
  if (X.name === 'wellbucket' && (X.full || wellFull()) && Y.name === 'o_can') { X.full = false; canFill('well bucket'); return true; }
  if (X.name === 'o_can' && Y.name === 'wellbucket') { say('The bucket is empty — turn the crank to lower it into the well'); return true; }
  if (X.name === 'wellbucket' && (X.full || wellFull()) && Y.d.cont && !Y.d.cont.plate) { Y.c.water = 1; Y.c.temp = 25; X.full = false; say('Poured in the water'); return true; }
  // ingredients
  if (ingr && Y.d.cont && Y.d.cont.cook) {
    if (X.lidClosed) { say('Take the lid off first'); return true; }
    if (hasLid(Y)) { say('Lift the pot lid first'); return true; }
    Y.c.items[ingr] = (Y.c.items[ingr] || 0) + 1; Y.c.cook = Math.min(Y.c.cook, 0.2); sndHit(0.4, 'clink', X.name);
    say({ rice: 'Rice in', veg: 'Vegetables in', spice: 'Spices in', tea: 'Tea leaves in', milk: 'Milk in', sugar: 'Sugar in', mango: 'Mango in' }[ingr] || 'Added'); return true;
  }
  // serving: plate or tumbler from a cooked pot
  if (X.d.cont && (X.d.cont.plate || X.d.cont.cup) && Y.d.cont && Y.d.cont.cook && Y.c.dish) {
    if (X.c.food) { say('That one is already full'); return true; }
    X.c.food = Y.c.dish; Y.c.portions = (Y.c.portions || 4) - 1; if (Y.c.portions <= 0) { Y.c.dish = null; Y.c.water = 0; Y.c.items = {}; Y.c.cook = 0; Y.c.portions = 4; }
    say('Served ' + DISH[X.c.food].name.toLowerCase()); return true;
  }
  // pouring from one pot into another
  if (X.d.cont && Y.d.cont && !Y.d.cont.plate && X.c.water > 0.1 && !X.c.dish) { Y.c.water = Math.min(1, Y.c.water + X.c.water); X.c.water = 0; say('Poured'); return true; }
  return false;
}
// ---- tapping one thing (nothing carried) ----
function interact(o, hit) {
  if (o.d.built && (tinkInteract(o) || musicTap(o) || scienceInteract(o) || (o.d.built === 'easel' && (paintNow(o), true)))) return true;
  if (!o) return false;
  if ((o.name === 'swing' || o.name === 'treeswing') && camMode === 'walk' && mode !== 'move') { RIDE.o = RIDE.o === o ? null : o; if (!RIDE.o) getOff(o); else say('On the swing · W/S or the stick to swing · tap to get off'); return true; }
  if (o === KW.tap || (o === KW.sink && hit && vlen(vsub(hit, worldPt(KW.tap, [0, 0.13, 0]))) < 0.3)) { TAP.on = !TAP.on; sndHit(0.5, 'clink', 'tap'); return true; }
  if (o === KW.stove) { if (STOVE.lit) { say('The fire is burning'); } else say(STOVE.fuel ? 'Bring the matchbox to light it' : 'It needs firewood'); return true; }
  if (o.lamp) { o.off = !o.off; sndHit(0.4, 'clink', o.name); return true; }
  if (o.name === 'k_ammi') { grindAmmi(); return true; }
  if (o.d.cont && (o.d.cont.plate || o.d.cont.cup) && o.c.food && o.name !== 'k_cocobowl') { o.c.food = null; o.c.dirty = true; sndHit(0.2, 'soft', 'eat'); say('Delicious'); return true; }
  if (isBook(o) && o.book && o.book.open) { turnPage(o); return true; }
  return false;
}
function grindAmmi() { if (!AMMI.coconut) { say('Put a coconut or grated coconut on the stone'); return; } AMMI.rolls++; sndHit(0.6, 'wood', 'grind'); puff(worldPt(byName.k_ammi, [0, 0.13, 0]), 2, 0.2);
  if (AMMI.rolls >= 4) { AMMI.coconut = 0; AMMI.rolls = 0; byName.k_chutbowl.c.food = 'chutney'; say('Chutney is ready in the bowl'); } else say('Grinding…'); }
function hideObj(o) { if (grab && grab.o === o) grabEnd(); removeBody(o); o.hidden = true; if (selected === o) select(null); $('bThrow').hidden = true; }

// ---- books: open them, turn the pages, close them ----
const pageMesh = (() => { const g = new GB(); g.box(0.5, 0, 0, 1, 0.003, 1, [0.9, 0.85, 0.72], M.PAGE, { exact: true, sharp: true }); return buildMesh(gl, g); })();
function openBookMesh(o) {
  const w = o.max[0] - o.min[0], h = o.max[1] - o.min[1], d = o.max[2] - o.min[2], t = Math.max(0.008, w / 2);
  const col = o.d.bookCol || BOOKC[(o.name.length * 7) % BOOKC.length];
  const g = new GB();
  for (const s of [-1, 1]) {
    g.box(s * d / 2, 0.002, 0, d, 0.004, h, col, M.BOOK, { exact: true, r: 0.002 });
    g.push(s * (d / 2 - 0.004), 0.004, 0, 0, 0, -s * 0.03); g.box(0, t / 2, 0, d - 0.012, t, h - 0.012, [0.86, 0.8, 0.66], M.PAGE, { exact: true, r: 0.004 }); g.pop();
  }
  return { mesh: buildMesh(gl, g), w: 2 * d, h, t, d };
}
function setBookOpen(o, open) {
  if (!o.book) o.book = { open: false, page: 0, pages: 6, turn: null, closed: { mesh: o.mesh, min: o.min, max: o.max, com: o.com, shapes: o.shapes } };
  if (o.book.open === open) return;
  const b = o.body, org = originOf(o), yaw = qyaw(b.quaternion);
  for (let i = b.shapes.length - 1; i >= 0; i--) b.removeShape(b.shapes[i]);
  if (open) {
    const ob = o.book.ob || (o.book.ob = openBookMesh(o));
    o.mesh = ob.mesh; o.min = ob.mesh.min; o.max = ob.mesh.max; o.com = [0, (o.max[1]) / 2, 0];
    o.shapes = [SB(0, ob.t / 2 + 0.003, 0, ob.w, ob.t + 0.006, ob.h)];
  } else { const c = o.book.closed; o.mesh = c.mesh; o.min = c.min; o.max = c.max; o.com = c.com; o.shapes = c.shapes; }
  for (const sh of o.shapes) b.addShape(new CANNON.Box(new Vec3(sh.h[0], sh.h[1], sh.h[2])), new Vec3(sh.c[0] - o.com[0], sh.c[1] - o.com[1], sh.c[2] - o.com[2]));
  b.updateMassProperties(); b.updateBoundingRadius(); o.rad = 0.5 * Math.hypot(o.max[0] - o.min[0], o.max[1] - o.min[1], o.max[2] - o.min[2]) + 0.05;
  placeBody(o, [org[0], org[1] + 0.03, org[2]], qFromYaw(yaw));
  o.book.open = open; o.book.turn = null; o.book.page = 0; syncBookBtn();
}
function turnPage(o) { if (!o.book || !o.book.open || o.book.turn !== null) return; o.book.turn = 0; sndHit(0.3, 'soft', 'page'); }
function stepBooks(dt) {
  for (const o of objs) { const B = o.book; if (!B || !B.open || B.turn === null) continue;
    B.turn += dt * 4.2; if (B.turn >= PI) { B.turn = null; B.page++; if (B.page >= B.pages) { setBookOpen(o, false); } } }
}
function drawPages(prog) {
  const m = m4();
  for (const o of objs) { const B = o.book; if (!B || !B.open || B.turn === null || o.hidden) continue;
    const ob = B.ob, q = new CQ(o.body.quaternion.x, o.body.quaternion.y, o.body.quaternion.z, o.body.quaternion.w).mult(new CQ().setFromAxisAngle(new Vec3(0, 0, 1), B.turn));
    m4trs(m, worldPt(o, [0, ob.t + 0.005, 0]), q, [ob.d - 0.012, 1, ob.h - 0.014], [0, 0, 0]); drawMesh(prog, pageMesh, m); }
}
const bRead = (() => { const b = document.createElement('button'); b.type = 'button'; b.id = 'bRead'; b.hidden = true; b.textContent = 'Open book';
  b.style.cssText = 'position:absolute;right:calc(86px + env(safe-area-inset-right,0px));bottom:calc(96px + env(safe-area-inset-bottom,0px));background:var(--accent);color:var(--accent-ink);border:0;font-weight:700;padding:12px 18px;border-radius:999px';
  $('app').appendChild(b); return b; })();
const bOpenSel = (() => { const b = document.createElement('button'); b.type = 'button'; b.id = 'selOpen'; b.hidden = true; $('sel').insertBefore(b, $('selReset')); return b; })();
const bTurnSel = (() => { const b = document.createElement('button'); b.type = 'button'; b.id = 'selTurn'; b.hidden = true; b.textContent = 'Turn page'; $('sel').insertBefore(b, $('selReset')); return b; })();
function syncBookBtn() {
  const c = grab && grab.carry ? grab.o : null; bRead.hidden = !isBook(c); if (isBook(c)) bRead.textContent = c.book && c.book.open ? 'Close book' : 'Open book';
  const s = selected; bOpenSel.hidden = !isBook(s); bTurnSel.hidden = !(isBook(s) && s.book && s.book.open); if (isBook(s)) bOpenSel.textContent = s.book && s.book.open ? 'Close book' : 'Open book';
}
bRead.onclick = () => { const c = grab && grab.carry ? grab.o : null; if (isBook(c)) setBookOpen(c, !(c.book && c.book.open)); syncBookBtn(); };
bOpenSel.onclick = () => { if (isBook(selected)) setBookOpen(selected, !(selected.book && selected.book.open)); syncBookBtn(); };
bTurnSel.onclick = () => { if (selected) turnPage(selected); };

// ---- curtains: tap to draw them closed or open ----
const CURT = { closed: false, k: 0 };
function stepCurtains(dt) {
  const want = CURT.closed ? 1 : 0; if (Math.abs(CURT.k - want) < 1e-3) return; CURT.k += clamp(want - CURT.k, -dt * 0.8, dt * 0.8);
  curtains.forEach((c, k) => { const xa = ROFF[0] + (k === 0 ? WIN.x0 - 0.5 : WIN.x1 - 0.12), z0 = ROFF[2] - ROOM.hd + 0.1, y0 = ROFF[1], mid = ROFF[0] + (WIN.x0 + WIN.x1) / 2;
    for (let i = 0; i < c.nx; i++) { const u = i / (c.nx - 1), open = xa + 0.62 * (0.5 + (u - 0.5) * 0.75), shut = k === 0 ? lerp(WIN.x0 - 0.45 + ROFF[0], mid, u) : lerp(mid, WIN.x1 + 0.45 + ROFF[0], u);
      c.pinTo(i, lerp(open, shut, CURT.k), y0 + 2.41, z0 + 0.05 + Math.sin(u * TAU * 2.2) * 0.05); } });
}

// ---- cooking, every frame ----
let smokeT = 0;
function stepKitchen(dt) {
  // the stove burns its wood
  if (STOVE.lit) { STOVE.burn -= dt / 120; if (STOVE.burn <= 0) { STOVE.fuel--; STOVE.burn = STOVE.fuel > 0 ? 1 : 0; if (!STOVE.fuel) { STOVE.lit = false; KW.stove.off = true; say('The fire has gone out'); } } }
  STOVE.heat += ((STOVE.lit ? 1 : 0) - STOVE.heat) * (1 - Math.exp(-dt * 0.6));
  KW.stove.d.lampK = 0.15 + 0.45 * STOVE.heat;
  smokeT -= dt; if (smokeT < 0) { smokeT = 0.25;
    if (STOVE.lit) puff([-6.2 + rr(-0.1, 0.1), roofH(-6.2, -8.5) + 1.85, -8.5], 2, 0.4);
    if (!KW.fire.off) puff([HS - 0.6 + rr(-0.1, 0.1), roofH(8.3, -7) + 1.75, -7], 1, 0.35); }
  // pots heat on a lit burner, cool elsewhere; dishes cook, then burn
  for (const o of CONTS) { const c = o.c, cd = o.d.cont; if (!cd.cook) continue;
    const hot = onBurner(o) && STOVE.heat > 0.3, lid = hasLid(o);
    c.temp += hot ? dt * (lid ? 9 : 6) * (c.water > 0.05 ? 1 : 3) : -dt * (c.temp - 25) * 0.02; c.temp = Math.min(c.temp, c.water > 0.05 ? 100 : 260);
    const boil = c.temp >= 99.5 && c.water > 0.05, what = whatCooks(c);
    if (boil) { if (what) { c.cook += dt / DISH[what].t * (lid ? 1.3 : 1); if (c.cook >= 1 && c.dish !== what) { c.dish = what; c.portions = 4; say(DISH[what].name + ' is ready'); } }
      c.water -= dt / (lid ? 260 : 150); if (Math.random() < dt * 6 && !lid) puff(contTop(o), 1, 0.25); if (Math.random() < dt * 2.5) sndHit(0.15, 'soft', 'bubble'); }
    if (c.water <= 0.05 && hot && (c.dish || Object.keys(c.items).length)) { c.burnt += dt / 25; if (Math.random() < dt * 4) puff(contTop(o), 1, 0.35); if (c.burnt >= 1 && c.dish !== 'burnt') { c.dish = 'burnt'; say('Oh no, it burnt'); } }
    c.water = Math.max(0, c.water);
  }
  // the tawa heats on a burner; a dosa browns, gets flipped, browns again, or burns
  { const t = byName.k_tawa, c = t.c, hot = onBurner(t) && STOVE.heat > 0.3; c.temp += hot ? dt * 14 : -dt * (c.temp - 25) * 0.03; c.temp = clamp(c.temp, 25, 260);
    if (c.dosa && c.temp > 120) { const k = dt / 10 * (c.temp / 220); if (c.dosa.flipped) c.dosa.cook2 += k; else c.dosa.cook += k;
      if ((c.dosa.cook > 2.2 || c.dosa.cook2 > 2) && Math.random() < dt * 4) puff(worldPt(t, [0, 0.03, 0]), 1, 0.3); if (Math.random() < dt * 3) puff(worldPt(t, [rr(-0.08, 0.08), 0.03, rr(-0.08, 0.08)]), 1, 0.12); } }
  // milk boils over if you leave it; the filter drips decoction
  for (const o of CONTS) { const c = o.c; if (!o.d.cont.cook) continue; const it = c.items, milkOnly = it.milk && !it.tea && Object.keys(it).length === 1;
    if (milkOnly && c.temp >= 99 && !hasLid(o)) { c.foam = (c.foam || 0) + dt / 7; if (c.foam > 1 && !c.over) { c.over = true; c.water = Math.max(0, c.water - 0.35); for (let i = 0; i < 6; i++) puff(contTop(o), 2, 0.6); say('The milk boiled over!'); } } else if (c.temp < 95) { c.foam = 0; c.over = false; } }
  { const f = byName.k_cfilter.c; if (f.items.coffee && f.water > 0.1 && f.dish !== 'decoction') { f.cook += dt / DISH.decoction.t; if (f.cook >= 1) { f.dish = 'decoction'; say('Decoction is ready · bring a tumbler'); } } }
  // the tap fills whatever stands under it
  if (TAP.on) { const sp = worldPt(KW.tap, [0, 0.15, 0.03]);
    for (const o of CONTS) { const b = o.body.position; if (o.d.cont.plate || Math.hypot(b.x - sp[0], b.z - sp[2]) > 0.12 || b.y > sp[1]) continue; o.c.water = Math.min(1, o.c.water + dt * 0.25); }
    if (Math.random() < dt * 8) puff([sp[0], TAP_FLOOR(sp), sp[2]], 1, 0.15); }
  const wb = byName.wellbucket; if (wb && wellFull()) wb.full = true;
  // a carried open book faces you, tipped up for reading
  if (grab && grab.carry && isBook(grab.o) && grab.o.book && grab.o.book.open) { const b = grab.o.body, q = new CQ().setFromAxisAngle(new Vec3(0, 1, 0), PI - cam.yaw).mult(new CQ().setFromAxisAngle(new Vec3(1, 0, 0), -0.75)); b.quaternion.copy(q); b.angularVelocity.set(0, 0, 0); }
  stepBooks(dt); stepCurtains(dt);
}
function TAP_FLOOR(sp) { // where the running water lands: a container under it, else the sink
  let y = TOP_SINK(); for (const o of CONTS) { const b = o.body.position; if (Math.hypot(b.x - sp[0], b.z - sp[2]) < 0.12 && b.y < sp[1]) y = Math.max(y, worldPt(o, [0, o.d.cont.h * Math.max(0.1, o.c.water), 0])[1]); } return y;
}
const TOP_SINK = () => worldPt(KW.sink, [0, 0.8, 0.03])[1];

// ---- drawing what's inside: water, rice, curry, chai, food on plates; the tap's stream ----
const discMesh = (() => { const g = new GB(); g.cyl(0, -0.5, 0, 1, 1, 22, [1, 1, 1], M.SHEET, { exact: true }); return buildMesh(gl, g); })();
const moundMesh = (() => { const g = new GB(); g.ell(0, 0, 0, 1, 1, 1, [1, 1, 1], M.WOOL, 16, { exact: true }); return buildMesh(gl, g); })();
const streamMesh = (() => { const g = new GB(); g.cyl(0, 0, 0, 1, 1, 10, [0.7, 0.78, 0.8], M.SHEET, { exact: true }); return buildMesh(gl, g); })();
const flameMesh = (() => { const g = new GB(); for (const [x, s] of [[0, 1], [-0.045, 0.7], [0.05, 0.75]]) g.ell(x, 0.06 * s, 0, 0.05 * s, 0.075 * s, 0.03, [1.0, 0.5, 0.15], M.FLAME, 10); g.ell(0, 0.015, 0, 0.11, 0.02, 0.04, [0.9, 0.25, 0.05], M.FLAME, 10); return buildMesh(gl, g); })();
const cm = m4();
function contentCol(c) {
  if (c.dish === 'burnt') return [0.05, 0.04, 0.03];
  if (c.dish) return DISH[c.dish].col;
  const it = c.items, raw = it.tea ? [0.42, 0.28, 0.16] : it.milk ? [0.9, 0.88, 0.82] : it.veg ? [0.42, 0.46, 0.18] : it.rice ? [0.8, 0.78, 0.7] : [0.16, 0.22, 0.24];
  return mix3(raw, DISH[whatCooks(c) || 'water'].col, clamp(c.cook, 0, 1) * 0.8);
}
function drawContents(prog) {
  for (const o of CONTS) { const c = o.c, cd = o.d.cont; if (o.hidden || cd.hidden) continue;
    const b = o.body.position; if (Math.hypot(b.x - cam.pos[0], b.y - cam.pos[1], b.z - cam.pos[2]) > 10) continue;
    const q = o.body.quaternion;
    if (cd.tawa) { if (!c.dosa) continue; const k = c.dosa.flipped ? c.dosa.cook2 : c.dosa.cook, col = k > 2 ? [0.08, 0.06, 0.04] : mix3([0.94, 0.92, 0.85], [0.84, 0.55, 0.2], clamp(k, 0, 1)); prog.f('uTint', col[0], col[1], col[2], 1);
      m4trs(cm, worldPt(o, [0, 0.016, 0]), q, [0.13, 0.003, 0.13], [0, 0, 0]); drawMesh(prog, discMesh, cm); continue; }
    if (cd.plate) { if (!c.food) { if (c.dirty) { prog.f('uTint', 0.5, 0.42, 0.3, 1); m4trs(cm, worldPt(o, [0, 0.012, 0]), q, [cd.r * 0.8, 0.002, cd.r * 0.8], [0, 0, 0]); drawMesh(prog, discMesh, cm); } continue; }
      if (c.food === 'dosa') { prog.f('uTint', 0.84, 0.55, 0.2, 1); m4trs(cm, worldPt(o, [0, 0.014, 0]), q, [cd.r * 0.95, 0.008, cd.r * 0.55], [0, 0, 0]); drawMesh(prog, moundMesh, cm); continue; } const col = c.food === 'burnt' ? [0.05, 0.04, 0.03] : DISH[c.food].col; prog.f('uTint', col[0], col[1], col[2], 1);
      m4trs(cm, worldPt(o, [0, 0.012, 0]), q, [cd.r * 0.6, 0.03, cd.r * 0.6], [0, 0, 0]); drawMesh(prog, moundMesh, cm); continue; }
    const lvl = cd.cup ? (c.food ? 0.8 : c.water) : Math.min(1.08, Math.max(c.water, c.dish && c.dish !== 'water' ? 0.45 : 0, Object.keys(c.items).length ? 0.2 : 0) + (c.foam || 0) * 0.35);
    if (lvl < 0.02) continue; const col = cd.cup && c.food ? DISH[c.food].col : contentCol(c);
    prog.f('uTint', col[0], col[1], col[2], 1);
    m4trs(cm, worldPt(o, [0, Math.max(0.006, cd.h * lvl * 0.92), 0]), q, [cd.r, 0.004, cd.r], [0, 0, 0]); drawMesh(prog, discMesh, cm);
  }
  if (STOVE.lit) { const q = KW.stove.body.quaternion, fl = 0.75 + 0.25 * STOVE.heat + 0.08 * Math.sin(tSim * 17) + 0.05 * Math.sin(tSim * 29);
    for (const x of [-0.3, 0.3]) { m4trs(cm, worldPt(KW.stove, [x, 0.29, 0.42]), q, [fl, fl * (1 + 0.1 * Math.sin(tSim * 11 + x * 9)), 1], [0, 0, 0]); drawMesh(prog, flameMesh, cm); } }
  if (TAP.on) { const sp = worldPt(KW.tap, [0, 0.15, 0.03]), y1 = TAP_FLOOR(sp); prog.f('uTint', 0.7, 0.8, 0.85, 1); m4trs(cm, [sp[0], y1, sp[2]], { x: 0, y: 0, z: 0, w: 1 }, [0.006 + 0.002 * Math.sin(tSim * 40), sp[1] - y1, 0.006], [0, 0, 0]); drawMesh(prog, streamMesh, cm); }
  prog.f('uTint', 0, 0, 0, 0);
}

// ---- riding a swing: you sit on the seat and pump with W/S (or the stick) ----
const RIDE = { o: null };
function getOff(o) { const b = o.body.position, f = qrot(o.body.quaternion, [-1, 0, 0]); walkTo([b.x + f[0] * 0.9, b.y + 1.6, b.z + f[2] * 0.9]); RIDE.o = null; }
function rideUpdate(dt, fz, jump) {
  const o = RIDE.o, b = o.body; if (jump) { getOff(o); return; }
  const seat = worldPt(o, [0.02, 0.1, 0]); cam.pos = [seat[0], seat[1] + 0.95, seat[2]]; PL.p = [seat[0], seat[1] - 0.5, seat[2]];
  if (fz) { const f = qrot(b.quaternion, [-1, 0, 0]); b.wakeUp(); b.applyForce(new Vec3(f[0] * fz * 70, 0, f[2] * fz * 70), b.position); }
}
// ---- water: light things float in the pond, heavy ones sink; everything slows down in water ----
function waterForces() {
  for (const o of DYN) { if (!o.inWorld || o.hidden) continue; const b = o.body, p = b.position;
    if (!WORLDCFG.pond || Math.hypot(p.x - POND.x, p.z - POND.z) > POND.R + 0.5 || p.y > POND.wy + 0.5) continue;
    const hgt = Math.max(0.02, o.max[1] - o.min[1]), sub = clamp((POND.wy - (p.y - hgt / 2)) / hgt, 0, 1); if (sub <= 0) continue;
    const vol = (o.max[0] - o.min[0]) * hgt * (o.max[2] - o.min[2]) * 0.6, lift = Math.min(vol * 1000, b.mass * 2.2) * SIM.g * sub;
    b.applyForce(new Vec3(0, lift, 0), p); b.velocity.scale(1 - 0.04 * sub, b.velocity); b.angularVelocity.scale(1 - 0.05 * sub, b.angularVelocity);
    if (b.velocity.y < -1 && sub < 0.5 && Math.random() < 0.3) { puff([p.x, POND.wy, p.z], 3, 0.6); splash(p.x, p.z); }
  }
}
// ---- reset: fires out, pots empty, taps off, books shut, curtains open, lamps on ----
RESET_HOOKS.push(pick => {
  const all = !pick;
  if (all || pick(KW.stove)) { STOVE.fuel = 0; STOVE.lit = false; STOVE.burn = 0; STOVE.heat = 0; KW.stove.off = true; TAP.on = false; }
  for (const o of CONTS) if (all || pick(o)) { o.c = { water: 0, items: {}, temp: 25, cook: 0, burnt: 0, dish: null, food: null }; }
  if (all || pick(byName.k_ammi)) { AMMI.coconut = 0; AMMI.rolls = 0; }
  for (const o of objs) { if (o.lamp && o !== KW.stove && (all || pick(o))) o.off = false; if (o.hidden && !o.clothed && !o.d.pool && (all || pick(o))) { o.hidden = false; } if (o.book && o.book.open && (all || pick(o))) setBookOpen(o, false); }
  if (all || pick(byName.bed)) CURT.closed = false;
  const wb = byName.wellbucket; if (wb && (all || pick(wb))) wb.full = false;
});
Object.assign(window.__room, { STOVE, TAP, useOn, interact, setBookOpen, CURT, byName });
