// ---------- Leo's courtyard house (Western Ghats) ----------
// World: x west(-)→east(+), z north(-)→south(+), y up. House 16 × 16 m centred at 0, front entrance on the south (+z).
// Ground floor top y=0, first floor y=3.2, attic y=6.35. Open courtyard 4 × 4 m in the centre, 2 m walkways round it.

// Leo's room keeps its own local frame (its furniture was laid out there); it sits on the first floor, north-west.
const ROOM = { hw: 2.8875, hd: 1.8875, eave: 2.85, ridge: 2.85 };
const OLD = { hw: 3.0, hd: 2.22 };
const ROFF = [-5.9625, 3.2, -6.9625];
const WIN = { x0: -0.12, x1: 1.72, y0: 0.95, y1: 2.05 };
const DOOR = { x0: 0.28, x1: 1.16, y1: 2.1 };
const WT = 0.3;
const HANG = { lantern: [-0.7, 2.8, -0.75], mobile: [1.2, 2.8, -1.45] };
// real sizes: house 18 × 18 m, open courtyard 6 × 6 m, 2 m walkway/gallery round it, rooms 4 m deep.
// ground floor 3.2 m floor-to-floor, first floor 3.0 m, attic ridge 2.6 m above the attic floor.
const FL = [0, 3.2, 6.2];
const HS = 9, CY = 3, GR = 5;
const RIDGE = { r: 7, y: 8.8, so: 1.175, si: 0.8 };
const roofH = (x, z) => { const ring = Math.max(Math.abs(x), Math.abs(z)); return ring >= RIDGE.r ? RIDGE.y - RIDGE.so * (ring - RIDGE.r) : RIDGE.y - RIDGE.si * (RIDGE.r - ring); };

const STATIC_BOXES = []; // [cx,cy,cz,w,h,d] solid, axis-aligned
const sbox = (cx, cy, cz, w, h, d) => STATIC_BOXES.push([cx, cy, cz, w, h, d]);
const HOUSE_LAMPS = []; // fixed lanterns: world positions
const WALL_LANTERNS = []; // hooks on wall brackets; the lanterns themselves are movable (05b)
const DOORWAYS = []; // filled while building walls; turned into swinging doors in 05b
const SHUTTERS = []; // outside window shutters; hinged, they open and close
const AREAS = []; // named spaces for the location readout
const area = (n, lvl, x0, x1, z0, z1, place) => AREAS.push({ n, lvl, x0, x1, z0, z1, place });

function buildHouse() {
  const g = new GB(); srand(2024);
  const box = (x0, x1, y0, y1, z0, z1, col, mat, o = {}) => { g.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, mat, Object.assign({ exact: true, sharp: true }, o)); if (o.solid !== false) sbox((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0); };
  // floor slab over a rectangle with rectangular holes, split into cells
  const slab = (x0, x1, z0, z1, y0, y1, holes, col, mat, g2 = 0) => {
    const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[1]]).filter(v => v > x0 && v < x1)])].sort((a, b) => a - b);
    const zs = [...new Set([z0, z1, ...holes.flatMap(h => [h[2], h[3]]).filter(v => v > z0 && v < z1)])].sort((a, b) => a - b);
    for (let j = 0; j < zs.length - 1; j++) {
      let run = null;
      const flush = () => { if (run) box(run[0], run[1], y0, y1, zs[j], zs[j + 1], col, mat, { g: g2 }); run = null; };
      for (let i = 0; i < xs.length - 1; i++) {
        const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
        const hole = holes.some(h => cx > h[0] && cx < h[1] && cz > h[2] && cz < h[3]);
        if (hole) flush(); else if (run) run[1] = xs[i + 1]; else run = [xs[i], xs[i + 1]];
      }
      flush();
    }
  };

  // ---- walls with openings ----
  // ax 'x': wall runs along x at z=c; ax 'z': runs along z at x=c. opening: {a0,a1,y0,y1,k:'d'|'w'|'a', side:+1/-1 interior, dbl, hinge:'a0'|'a1', open}
  const wall = (ax, c, a0, a1, y0, y1, t, opens = []) => {
    const fb = (a, y, d, la, ly, ld, col, mat, o = {}) => { if (ax === 'x') g.box(a, y, c + d, la, ly, ld, col, mat, o); else g.box(c + d, y, a, ld, ly, la, col, mat, o); };
    const sb = (a, y, d, la, ly, ld) => { if (ax === 'x') sbox(a, y, c + d, la, ly, ld); else sbox(c + d, y, a, ld, ly, la); };
    const seg = (s0, s1, h0, h1) => { if (s1 - s0 < 0.005 || h1 - h0 < 0.005) return; fb((s0 + s1) / 2, (h0 + h1) / 2, 0, s1 - s0, h1 - h0, t, C.plaster, M.PLASTER, { exact: true, sharp: true }); sb((s0 + s1) / 2, (h0 + h1) / 2, 0, s1 - s0, h1 - h0, t); };
    opens = opens.slice().sort((p, q) => p.a0 - q.a0); let s = a0;
    for (const o of opens) {
      seg(s, o.a0, y0, y1); seg(o.a0, o.a1, y0, o.y0); seg(o.a0, o.a1, o.y1, y1); s = o.a1;
      const w = o.a1 - o.a0, h = o.y1 - o.y0, am = (o.a0 + o.a1) / 2, ym = (o.y0 + o.y1) / 2, side = o.side || (c === 0 ? 1 : -Math.sign(c));
      fb(o.a0 - 0.045, ym + 0.02, 0, 0.09, h + 0.04, t + 0.07, C.wood, M.WOOD, { g: 1, r: 0.01 });
      fb(o.a1 + 0.045, ym + 0.02, 0, 0.09, h + 0.04, t + 0.07, C.wood, M.WOOD, { g: 1, r: 0.01 });
      fb(am, o.y1 + 0.05, 0, w + 0.2, 0.1, t + 0.08, C.wood, M.WOOD, { g: 0, r: 0.01 });
      if (o.k === 'w') {
        fb(am, o.y0 - 0.015, side * 0.16, w + 0.26, 0.05, t + 0.32, C.woodL, M.WOOD, { g: 0, r: 0.012 }); sb(am, o.y0 - 0.015, side * 0.16, w + 0.26, 0.05, t + 0.32);
        fb(am, ym, -side * 0.03, 0.06, h, 0.06, C.wood, M.WOOD, { g: 1 });
        for (const f of [1 / 3, 2 / 3]) fb(am, o.y0 + h * f, -side * 0.03, w, 0.045, 0.045, C.wood, M.WOOD, { g: 0 });
        for (const f of [1 / 4, 3 / 4]) fb(o.a0 + w * f, ym, -side * 0.03, 0.03, h, 0.03, C.wood, M.WOOD, { g: 1 });
        // shutters folded open outside
        if (o.shut !== false && Math.abs(c) >= 7.9) SHUTTERS.push({ ax, c: c - side * (t / 2 + 0.035), a0: o.a0 - 0.09, a1: o.a1 + 0.09, y0: o.y0, h, ext: -side });
      } else if (o.k === 'd') {
        fb(am, o.y0 + 0.01, 0, w, 0.02, t, C.woodD, M.WOOD, { g: 0 });
        DOORWAYS.push({ ax, c, a0: o.a0, a1: o.a1, y0: o.y0, h, dbl: !!o.dbl, hinge: o.hinge || 'a0', side, open: o.open !== undefined ? o.open : 0.5, name: o.name || 'Door', leo: !!o.leo });
      }
    }
    seg(s, a1, y0, y1);
  };
  const W = (a0, a1, y0, y1, k = 'w', o = {}) => Object.assign({ a0, a1, y0, y1, k }, o);
  const win = (a0, a1, lvl = 0, y0 = 1.0, y1 = 2.25, o = {}) => W(a0, a1, FL[lvl] + y0, FL[lvl] + y1, 'w', o);
  const dr = (a0, a1, lvl = 0, h = 2.15, o = {}) => W(a0, a1, FL[lvl], FL[lvl] + h, 'd', o);
  const arch = (a0, a1, lvl = 0, h = 2.4) => W(a0, a1, FL[lvl], FL[lvl] + h, 'a');
  const OT = 0.3, IT = 0.16;

  // ---- plinth, floors ----
  const H0 = FL[1] - 0.22, H1top = FL[2] - 0.15;
  slab(-HS - 0.15, HS + 0.15, -HS - 0.15, HS + 0.15, -0.6, -0.04, [[-CY, CY, -CY, CY]], [1, 1, 1], M.STONE);
  // ground floors: stone in the walkway, kitchen, utility and bath; planks elsewhere
  slab(-GR, GR, -GR, GR, -0.06, 0, [[-CY, CY, -CY, CY]], [1, 1, 1], M.STONE);
  slab(-HS, -3, -HS, -GR, -0.06, 0, [], [1, 1, 1], M.STONE); // kitchen
  slab(-3, HS, -HS, -GR, -0.06, 0, [], C.floor, M.PLANK, 2);
  slab(-HS, -GR, -GR, GR, -0.06, 0, [], C.floor, M.PLANK, 0);
  slab(GR, HS, -GR, GR, -0.06, 0, [], C.floor, M.PLANK, 0);
  slab(-HS, 4, GR, HS, -0.06, 0, [], C.floor, M.PLANK, 2);
  slab(4, HS, GR, HS, -0.06, 0, [], [1, 1, 1], M.STONE); // utility + bath
  // the courtyard: sunk 15 cm, stone-paved, with a kerb
  box(-CY, CY, -0.6, -0.15, -CY, CY, [1, 1, 1], M.STONE, { sharp: false });
  for (const [x0, x1, z0, z1] of [[-CY - 0.05, CY + 0.05, -CY - 0.05, -CY + 0.05], [-CY - 0.05, CY + 0.05, CY - 0.05, CY + 0.05], [-CY - 0.05, -CY + 0.05, -CY + 0.05, CY - 0.05], [CY - 0.05, CY + 0.05, -CY + 0.05, CY - 0.05]]) box(x0, x1, -0.2, -0.02, z0, z1, [0.7, 0.64, 0.55], M.STONE, { sharp: false, r: 0.01 });
  // first floor (also the ground-floor ceiling) and the attic floor over the north wing
  const STAIR_HOLE = [0.9, 3.92, 6.8, 8.85];
  slab(-HS, HS, -HS, HS, H0, FL[1], [[-CY, CY, -CY, CY], STAIR_HOLE], C.floor, M.PLANK, 2);
  slab(-HS, HS, -HS, -GR, H1top, FL[2], [], C.floor, M.PLANK, 0);
  // ceiling beams under the first floor and under the attic
  const beamZ = (x, z0, z1, y0, y1) => box(x - 0.08, x + 0.08, y0, y1, z0, z1, C.beam, M.BEAM, { g: 2, solid: false, sharp: false, r: 0.02 });
  for (let x = -8.4; x < 9; x += 1.2) {
    if (Math.abs(x) < CY + 0.05) { beamZ(x, -HS, -CY - 0.05, 2.8, H0); beamZ(x, CY + 0.05, x > 0.85 && x < 3.97 ? STAIR_HOLE[2] : HS, 2.8, H0); }
    else if (x > 0.85 && x < 3.97) beamZ(x, -HS, STAIR_HOLE[2], 2.8, H0);
    else beamZ(x, -HS, HS, 2.8, H0);
    beamZ(x, -HS, -GR, H1top - 0.18, H1top);
  }

  // ---- ground floor walls ----
  // outer
  wall('x', -HS, -HS - 0.15, HS + 0.15, 0, FL[1], OT, [win(-8.5, -7.4, 0, 1.05, 2.2), win(-5.2, -4.1, 0, 1.05, 2.2), win(-1.1, 1.1), dr(1.5, 2.4, 0, 2.1, { name: 'Back door', side: 1, open: 0 }), win(4.6, 5.8), win(7.0, 8.2)]);
  wall('z', HS, -HS, HS, 0, FL[1], OT, [win(-3.6, -2.4), win(-1.2, 0), win(2.0, 3.2), win(6.6, 7.4, 0, 1.5, 2.2)]);
  wall('x', HS, -HS - 0.15, HS + 0.15, 0, FL[1], OT, [win(-7.8, -6.6), dr(-5.4, -4.6, 0, 2.1, { name: 'Foyer door', side: -1, open: 0 }), win(-3.4, -2.4), dr(-0.8, 0.8, 0, 2.6, { dbl: true, name: 'Front doors', side: 1, open: 1.45 }), win(5.0, 5.8, 0, 1.5, 2.2), win(7.2, 8.2, 0, 1.5, 2.2)]);
  wall('z', -HS, -HS, HS, 0, FL[1], OT, [dr(-7.6, -6.7, 0, 2.1, { name: 'Kitchen door', side: 1, open: 0 }), win(-4.1, -3.4, 0, 1.45, 2.15), win(-1.4, -0.2), win(2.0, 3.2), win(6.4, 7.6)]);
  // ring walls between rooms and the walkway (they run the full width; the wings sit between them)
  wall('x', -GR, -HS, HS, 0, H0, IT, [dr(-8.2, -7.4, 0, 2.1, { name: 'Pantry door', side: 1 }), dr(-4.45, -3.6, 0, 2.1, { name: 'Kitchen door', side: -1, open: 0.6 }), win(-2.4, -1.4, 0, 1.0, 2.1, { side: -1 }), dr(-0.7, 0.7, 0, 2.3, { dbl: true, name: 'Dining doors', side: -1, open: 1.1 }), win(1.4, 2.4, 0, 1.0, 2.1, { side: -1 }), dr(3.6, 4.45, 0, 2.1, { name: 'Living room door', side: -1, open: 0.8 })]);
  wall('x', GR, -HS, HS, 0, H0, IT, [dr(-7.0, -6.2, 0, 2.1, { name: 'Bedroom door', side: 1, open: 0.4 }), win(-3.6, -2.6, 0, 1.0, 2.1, { side: 1 }), arch(-1.3, 1.3, 0, 2.5), win(2.6, 3.6, 0, 1.0, 2.1, { side: 1 })]);
  wall('z', -GR, -GR, GR, 0, H0, IT, [dr(-4.4, -3.6, 0, 2.1, { name: 'Pantry door', side: -1, open: 0.3 }), win(-1.6, -0.6, 0, 1.0, 2.1, { side: -1 }), dr(1.2, 2.05, 0, 2.1, { name: 'Bedroom door', side: -1, open: 0.7 }), win(3.2, 4.2, 0, 1.0, 2.1, { side: -1 })]);
  wall('z', GR, -GR, GR, 0, H0, IT, [win(-4.4, -3.4, 0, 1.0, 2.1, { side: 1 }), dr(-2.4, -1.55, 0, 2.1, { name: 'Study door', side: 1, open: 0.6 }), win(-0.6, 0.4, 0, 1.0, 2.1, { side: 1 }), dr(2.4, 3.25, 0, 2.1, { name: 'Store room door', side: 1, open: 0.2 })]);
  // partitions inside the wings
  wall('z', -3, -HS, -GR, 0, H0, IT, [dr(-7.5, -6.6, 0, 2.1, { name: 'Kitchen door', side: 1, open: 1.2 })]);
  wall('z', 3, -HS, -GR, 0, H0, IT, [arch(-7.8, -6.2, 0, 2.4)]);
  wall('x', -2.5, -HS, -GR, 0, H0, IT, []);
  wall('x', 0.5, GR, HS, 0, H0, IT, []);
  wall('z', -4, GR, HS, 0, H0, IT, [dr(6.3, 7.2, 0, 2.1, { name: 'Foyer door', side: 1, open: 0.5 })]);
  wall('z', 4, GR, HS, 0, H0, IT, [dr(5.4, 6.25, 0, 2.1, { name: 'Utility door', side: 1, open: 0.4 })]);
  wall('z', 6.5, GR, HS, 0, H0, IT, [dr(5.4, 6.2, 0, 2.1, { name: 'Bathroom door', side: 1, open: 0.3 })]);

  // ---- first floor walls ----
  const y1 = FL[1], yT = FL[2] + 0.0, lx0 = ROFF[0] + WIN.x0, lx1 = ROFF[0] + WIN.x1;
  wall('x', -HS, -HS - 0.15, HS + 0.15, y1, yT, OT, [W(lx0, lx1, y1 + WIN.y0, y1 + WIN.y1, 'w', { shut: false }), win(-0.6, 0.6, 1), win(4.0, 4.8, 1, 1.4, 2.2), win(7.2, 7.8, 1, 1.4, 2.2)]);
  wall('z', -HS, -HS, HS, y1, yT, OT, [win(-3.0, -1.8, 1), win(0.6, 1.8, 1), win(6.4, 7.6, 1)]);
  wall('z', HS, -HS, -GR, y1, yT, OT, [win(-7.4, -6.6, 1, 1.4, 2.2)]);
  wall('z', HS, GR, HS, y1, yT, OT, [win(6.4, 7.6, 1)]);
  wall('x', HS, -HS - 0.15, HS + 0.15, y1, yT, OT, [win(-6.4, -5.2, 1), win(-3.0, -1.8, 1), win(-0.9, 0.9, 1, 0.9, 2.3), win(5.2, 6.4, 1)]);
  wall('x', -GR, -HS, HS, y1, H1top, IT, [W(ROFF[0] + DOOR.x0, ROFF[0] + DOOR.x1, y1, y1 + DOOR.y1, 'a'), dr(-0.45, 0.45, 1, 2.1, { name: 'Guest room door', side: -1, open: 0.5 }), dr(3.6, 4.3, 1, 2.1, { name: 'Bathroom door', side: -1, open: 0.3 }), dr(7.1, 7.8, 1, 2.1, { name: 'Linen room door', side: -1, open: 0.2 })]);
  wall('z', -3, -HS, -GR, y1, H1top, IT, []);
  wall('z', 3, -HS, -GR, y1, H1top, IT, []);
  wall('z', 6, -HS, -GR, y1, H1top, IT, []);
  // wall plate on top of the outer walls, under the roof
  for (const [x0, x1, z0, z1] of [[-HS - 0.15, HS + 0.15, -HS - 0.15, -HS + 0.15], [-HS - 0.15, HS + 0.15, HS - 0.15, HS + 0.15], [-HS - 0.15, -HS + 0.15, -HS, HS], [HS - 0.15, HS + 0.15, -HS, -GR], [HS - 0.15, HS + 0.15, GR, HS]])
    box(x0, x1, yT, 6.45, z0, z1, C.beam, M.BEAM, { g: Math.abs(x1 - x0) > 1 ? 0 : 2, sharp: false, r: 0.02 });
  // the forest balcony: east first floor open between pillars
  box(HS - 0.15, HS + 0.15, yT, 6.45, -GR, GR, C.beam, M.BEAM, { g: 2, sharp: false, r: 0.02 });
  for (const z of [-GR, -1.67, 1.67, GR]) pillar(HS, z, y1, yT, 0.22, false);
  railing(HS - 0.05, -GR + 0.15, HS - 0.05, -1.82, y1); railing(HS - 0.05, -1.52, HS - 0.05, 1.52, y1); railing(HS - 0.05, 1.82, HS - 0.05, GR - 0.15, y1);

  // ---- courtyard pillars, gallery railing, skirt roofs ----
  const PT = 5.5, CP = [];
  for (const a of [-CY, -1, 1, CY]) { CP.push([a, -CY], [a, CY]); }
  CP.push([-CY, -1], [-CY, 1], [CY, -1], [CY, 1]);
  for (const [x, z] of CP) { pillar(x, z, 0, H0, 0.26, true); pillar(x, z, y1, PT, 0.22, false); }
  for (const sg of [-1, 1]) for (const [a0, a1] of [[-CY + 0.14, -1.14], [-0.86, 0.86], [1.14, CY - 0.14]]) { railing(a0, sg * CY, a1, sg * CY, y1); railing(sg * CY, a0, sg * CY, a1, y1); }
  for (const sg of [-1, 1]) { box(-CY - 0.2, CY + 0.2, PT, PT + 0.16, sg * CY - 0.1, sg * CY + 0.1, C.beam, M.BEAM, { g: 0, sharp: false, r: 0.02 }); box(sg * CY - 0.1, sg * CY + 0.1, PT, PT + 0.16, -CY - 0.1, CY + 0.1, C.beam, M.BEAM, { g: 2, sharp: false, r: 0.02 }); }
  for (const sg of [-1, 1]) { box(-CY - 0.15, CY + 0.15, 2.78, H0, sg * CY - 0.09, sg * CY + 0.09, C.beam, M.BEAM, { g: 0, solid: false, sharp: false, r: 0.02 }); box(sg * CY - 0.09, sg * CY + 0.09, 2.78, H0, -CY - 0.1, CY + 0.1, C.beam, M.BEAM, { g: 2, solid: false, sharp: false, r: 0.02 }); }
  skirt();

  // ---- stairs: hall (U-shaped, 18 risers of 17.8 cm, 28 cm treads); nook → attic (17 risers) ----
  const rise = FL[1] / 18, run = 0.28;
  for (let i = 0; i < 9; i++) step(0.9 + i * run, 0.9 + (i + 1) * run, 7.9, 8.85, 0, (i + 1) * rise);
  step(0.9 + 9 * run, 3.92, 6.8, 8.85, 0, 9 * rise);
  for (let j = 0; j < 9; j++) step(0.9 + (8 - j) * run, 0.9 + (9 - j) * run, 6.8, 7.8, 0, (10 + j) * rise);
  box(0.9, 0.9 + 9 * run, 0, 1.6, 7.8, 7.9, C.woodD, M.PLANK, { g: 0 });
  stairRail([0.9, rise + 0.9, 7.85], [0.9 + 9 * run, 9 * rise + 0.9, 7.85]);
  stairRail([0.9 + 9 * run, 10 * rise + 0.9, 6.82], [0.9, FL[1] + 0.9, 6.82]);
  railing(2.52, 6.8, 3.92, 6.8, y1, 0.95); sbox(1.7, y1 + 0.45, 6.82, 1.6, 0.9, 0.08); // where the climbing stair rail rises above the floor it is the guard, so the gallery railing stops there railing(0.9, 7.9, 0.9, 8.85, y1, 0.95);
  const AR = (FL[2] - FL[1]) / 17, AX = [-7.0, -6.0];
  for (let j = 0; j < 17; j++) { const zt = -GR + run * (17 - j); step(AX[0], AX[1], zt - run, zt, y1, y1 + AR * (j + 1)); }
  stairRail([AX[1] + 0.02, y1 + 0.9 + AR, -GR + run * 17], [AX[1] + 0.02, FL[2] + 0.9, -GR]);
  railing(-HS + 0.15, -GR, AX[0] - 0.05, -GR, FL[2]); railing(AX[1] + 0.05, -GR, HS - 0.15, -GR, FL[2]);

  // ---- front veranda with gable porch, back veranda ----
  const VZ = HS + 2.2;
  box(-6.2, 6.2, -0.6, 0, HS, VZ, [1, 1, 1], M.STONE, { sharp: false, r: 0.02 });
  box(-1.5, 1.5, -0.6, -0.2, VZ, VZ + 0.3, [1, 1, 1], M.STONE, { sharp: false, r: 0.015 });
  box(-1.5, 1.5, -0.6, -0.4, VZ + 0.3, VZ + 0.6, [1, 1, 1], M.STONE, { sharp: false, r: 0.015 });
  for (const x of [-5.95, -1.7, 1.7, 5.95]) pillar(x, VZ - 0.25, 0, 2.8, 0.24, true);
  box(-6.3, 6.3, 2.66, 2.8, VZ - 0.35, VZ - 0.15, C.beam, M.BEAM, { g: 0, sharp: false, r: 0.02 });
  leanTo(-6.5, -2.1, HS, VZ + 0.3, 3.3, 2.7); leanTo(2.1, 6.5, HS, VZ + 0.3, 3.3, 2.7);
  gablePorch(-2.4, 2.4, HS - 0.3, VZ + 0.5, 3.0, 4.1);
  box(-6.6, 6.6, -0.6, 0, -VZ, -HS, [1, 1, 1], M.STONE, { sharp: false, r: 0.02 });
  box(-0.9, 0.9, -0.6, -0.3, -VZ - 0.3, -VZ, [1, 1, 1], M.STONE, { sharp: false, r: 0.015 });
  for (const x of [-6.35, -3.2, 3.2, 6.35]) pillar(x, -VZ + 0.25, 0, 2.8, 0.24, true);
  box(-6.5, 6.5, 2.66, 2.8, -VZ + 0.15, -VZ + 0.35, C.beam, M.BEAM, { g: 0, sharp: false, r: 0.02 });
  leanTo(-6.8, 6.8, -HS, -VZ - 0.3, 3.3, 2.7);
  box(-10.0, -9.15, -0.6, -0.3, -7.7, -6.6, [1, 1, 1], M.STONE, { sharp: false, r: 0.015 });

  // ---- courtyard planter and tree ----
  g.cyl(0, -0.15, 0, 1.25, 0.55, 32, [1, 1, 1], M.BRICK, { caps: false, exact: true });
  g.cyl(0, -0.15, 0, 1.1, 0.55, 32, [0.7, 0.5, 0.35], M.BRICK, { caps: false, exact: true });
  g.cyl(0, 0.38, 0, 1.28, 0.06, 32, [0.75, 0.68, 0.58], M.STONE, { exact: true });
  g.cyl(0, 0.3, 0, 1.11, 0.02, 28, [0.28, 0.2, 0.13], M.PAINT, { exact: true });
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; sbox(Math.cos(a) * 0.95, 0.1, Math.sin(a) * 0.95, 0.75, 0.5, 0.75); }
  tree(0, 0.32, 0);
  for (let i = 0; i < 70; i++) { const a = rnd() * TAU, r = rr(0.1, 1.0); g.leaf(Math.cos(a) * r, 0.33, Math.sin(a) * r, rr(0.12, 0.22), rr(0.08, 0.12), rnd() * TAU, -rr(0.2, 1.1), [0.2, 0.38, 0.12]); }
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = rr(0.2, 0.95); g.ell(Math.cos(a) * r, 0.42, Math.sin(a) * r, 0.03, 0.025, 0.03, rnd() < 0.5 ? [0.85, 0.35, 0.45] : [0.95, 0.9, 0.8], M.SHEET, 6, { exact: true }); }

  // ---- fixed wall lanterns ----
  for (const [x, y, z, ry] of [[-2.0, 2.15, -GR + 0.08, 0], [2.0, 2.15, -GR + 0.08, 0], [-2.2, 2.15, GR - 0.08, PI], [2.2, 2.15, GR - 0.08, PI], [-GR + 0.08, 2.15, -2.4, PI / 2], [-GR + 0.08, 2.15, 2.6, PI / 2], [GR - 0.08, 2.15, -0.9, -PI / 2], [GR - 0.08, 2.15, 1.5, -PI / 2],
    [-2.0, 5.1, -GR + 0.08, 0], [2.0, 5.1, -GR + 0.08, 0],
    [-1.3, 2.2, HS + 0.17, 0], [1.3, 2.2, HS + 0.17, 0], [-0.6, 2.2, -HS - 0.17, PI], [3.0, 2.2, -HS - 0.17, PI]]) wallLantern(x, y, z, ry);

  // ---- Leo's window details: curtain rod, leafy branches outside, hooks in the ceiling ----
  const rz = -HS + OT / 2 + 0.09;
  g.cyl(lx0 - 0.5, y1 + 2.42, rz, 0.016, (lx1 - lx0) + 1.0, 10, C.woodD, M.WOOD, { rz: -PI / 2 });
  for (const x of [lx0 - 0.5, lx1 + 0.5]) g.ell(x, y1 + 2.42, rz, 0.03, 0.03, 0.03, C.woodD, M.WOOD, 10);
  srand(21);
  const sprig = (cx, cy, cz, n, sx, sy) => { for (let i = 0; i < n; i++) g.leaf(cx + rr(-sx, sx), cy + rr(-sy, sy), cz + rr(-0.25, 0.25), rr(0.1, 0.17), rr(0.06, 0.1), rr(0, TAU), rr(-1.4, 1.4), [0.16, 0.32, 0.12]); };
  sprig(lx0 + 0.3, y1 + 2.4, -HS - 1.0, 110, 0.55, 0.25); sprig(lx1 - 0.2, y1 + 2.3, -HS - 1.05, 100, 0.5, 0.3); sprig(lx1 + 0.4, y1 + 1.5, -HS - 1.1, 50, 0.18, 0.45);
  for (const hk of [HANG.lantern, HANG.mobile]) g.cyl(hk[0] + ROFF[0], hk[1] + ROFF[1] - 0.005, hk[2] + ROFF[2], 0.022, H1top - (hk[1] + ROFF[1]) + 0.01, 10, C.metal, M.METAL);

  // ---- site ground and forecourt ----
  // (the ground itself, paths and gardens are built in 04b_grounds)
  g.quad([-6.5, -0.585, VZ + 0.6], [6.5, -0.585, VZ + 0.6], [6.5, -0.585, 14.75], [-6.5, -0.585, 14.75], [1, 1, 1], M.STONE, [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 1, 0]);

  // ---- named rooms (location readout and Places), real sizes ----
  area('Kitchen', 0, -HS, -3, -HS, -GR); area('Dining room', 0, -3, 3, -HS, -GR); area('Living room', 0, 3, HS, -HS, -GR);
  area('Pantry', 0, -HS, -GR, -GR, -2.5); area('Bedroom 1', 0, -HS, -GR, -2.5, GR); area('Study', 0, GR, HS, -GR, 0.5); area('Store room', 0, GR, HS, 0.5, GR);
  area('Courtyard', 0, -CY, CY, -CY, CY); area('Courtyard walkway', 0, -GR, GR, -GR, GR);
  area('Entry foyer', 0, -HS, -4, GR, HS); area('Hall and stairs', 0, -4, 4, GR, HS); area('Utility', 0, 4, 6.5, GR, HS); area('Bathroom', 0, 6.5, HS, GR, HS);
  area('Front veranda', 0, -6.2, 6.2, HS, VZ + 0.6); area('Back veranda', 0, -6.6, 6.6, -VZ - 0.3, -HS);
  area("Leo's room", 1, -HS, -3, -HS, -GR); area('Guest room', 1, -3, 3, -HS, -GR); area('Upstairs bathroom', 1, 3, 6, -HS, -GR); area('Linen room', 1, 6, HS, -HS, -GR);
  area('Sitting nook', 1, -HS, -GR, -GR, GR); area('Forest balcony', 1, GR, HS, -GR, GR); area('Gallery', 1, -HS, HS, -GR, HS);
  area('Attic loft', 2, -HS, HS, -HS, -GR);

  return g;

  // ----- helpers (hoisted) -----
  function step(x0, x1, z0, z1, yb, yt) { box(x0, x1, yb, yt, z0, z1, C.woodL, M.WOOD, { g: x1 - x0 > z1 - z0 ? 0 : 2, sharp: false, r: 0.012 }); }
  function pillar(x, z, yb, yt, w, stoneBase) {
    const h = yt - yb;
    if (stoneBase) { g.box(x, yb + 0.22, z, w + 0.18, 0.44, w + 0.18, [0.7, 0.64, 0.55], M.STONE, { exact: true, r: 0.02 }); }
    const sb0 = stoneBase ? 0.44 : 0;
    g.box(x, yb + sb0 + (h - sb0) / 2, z, w, h - sb0, w, C.woodR, M.WOOD, { g: 1, r: 0.025 });
    for (const f of [0.12, 0.5, 0.86]) { const yy = yb + sb0 + (h - sb0) * f; g.box(x, yy, z, w + 0.07, 0.07, w + 0.07, C.woodR, M.WOOD, { r: 0.025 }); g.ell(x, yy + 0.08, z, w * 0.62, 0.05, w * 0.62, C.woodR, M.WOOD, 12); }
    g.box(x, yt - 0.07, z, w + 0.16, 0.14, w + 0.16, C.beam, M.BEAM, { r: 0.02 });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.box(x + dx * (w / 2 + 0.11), yt - 0.2, z + dz * (w / 2 + 0.11), dx ? 0.22 : 0.08, 0.12, dz ? 0.22 : 0.08, C.beam, M.BEAM, { r: 0.015 });
    sbox(x, (yb + yt) / 2, z, w + (stoneBase ? 0.18 : 0), yt - yb, w + (stoneBase ? 0.18 : 0));
  }
  function baluster(x, yb, z, h) {
    g.cyl(x, yb, z, 0.035, 0.07, 8, C.woodR, M.WOOD, { exact: true });
    g.cyl(x, yb + 0.07, z, 0.03, h * 0.28, 8, C.woodR, M.WOOD, { r2: 0.05, exact: true, caps: false });
    g.cyl(x, yb + 0.07 + h * 0.28, z, 0.05, h * 0.32, 8, C.woodR, M.WOOD, { r2: 0.025, exact: true, caps: false });
    g.cyl(x, yb + 0.07 + h * 0.6, z, 0.025, h * 0.4 - 0.07, 8, C.woodR, M.WOOD, { r2: 0.032, exact: true });
  }
  function railing(x0, z0, x1, z1, yb, h = 0.92) {
    const L = Math.hypot(x1 - x0, z1 - z0), ax = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 'x' : 'z';
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (ax === 'x') { g.box(cx, yb + h - 0.04, cz, L, 0.08, 0.11, C.woodR, M.WOOD, { g: 0, r: 0.02 }); g.box(cx, yb + 0.06, cz, L, 0.07, 0.08, C.woodR, M.WOOD, { g: 0, r: 0.015 }); sbox(cx, yb + h / 2, cz, L, h, 0.1); }
    else { g.box(cx, yb + h - 0.04, cz, 0.11, 0.08, L, C.woodR, M.WOOD, { g: 2, r: 0.02 }); g.box(cx, yb + 0.06, cz, 0.08, 0.07, L, C.woodR, M.WOOD, { g: 2, r: 0.015 }); sbox(cx, yb + h / 2, cz, 0.1, h, L); }
    const n = Math.max(2, Math.round(L / 0.15));
    for (let i = 1; i < n; i++) { const t = i / n; baluster(lerp(x0, x1, t), yb + 0.095, lerp(z0, z1, t), h - 0.18); }
    for (const [x, z] of [[x0, z0], [x1, z1]]) { g.box(x, yb + h / 2 + 0.03, z, 0.11, h + 0.06, 0.11, C.woodR, M.WOOD, { g: 1, r: 0.02 }); g.ell(x, yb + h + 0.09, z, 0.06, 0.06, 0.06, C.woodR, M.WOOD, 10); }
  }
  function stairRail(a, b) {
    const d = vsub(b, a), L = vlen(d), n = Math.round(Math.hypot(d[0], d[2]) / 0.2);
    const ry = Math.atan2(-d[2], d[0]), pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
    g.push((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, ry, 0, pitch); g.box(0, 0, 0, L, 0.08, 0.1, C.woodR, M.WOOD, { g: 0, r: 0.02 }); g.pop();
    for (let i = 0; i <= n; i++) { const t = i / n, p = vadd(a, vsc(d, t)), hb = i === 0 || i === n ? 0.95 : 0.85; g.box(p[0], p[1] - hb / 2, p[2], i === 0 || i === n ? 0.12 : 0.04, hb, i === 0 || i === n ? 0.12 : 0.04, C.woodR, M.WOOD, { g: 1, r: 0.01 }); }
    g.ell(a[0], a[1] + 0.1, a[2], 0.07, 0.07, 0.07, C.woodR, M.WOOD, 10);
  }
  function tileQuad(a, b, c, d, u0 = 0, v0 = 0) { // a,b along the eave (low); c above b, d above a. Tiles on top, planks underneath.
    if (vcross(vsub(b, a), vsub(d, a))[1] < 0) return tileQuad(b, a, d, c, u0, v0);
    const ev = vnorm(vsub(b, a)), up = vsub(d, a), vlen0 = vlen(vsub(up, vsc(ev, vdot(up, ev))));
    const UV = p => { const q = vsub(p, a); const u = vdot(q, ev), w = vsub(q, vsc(ev, u)); return [u + u0, vlen(w) + v0]; };
    g.quad(a, b, c, d, [1, 1, 1], M.TILE, [UV(a), UV(b), UV(c), UV(d)]);
    const n = vnorm(vcross(vsub(b, a), vsub(d, a))), o = vsc(n, -0.1);
    g.quad(vadd(d, o), vadd(c, o), vadd(b, o), vadd(a, o), C.woodD, M.PLANK, [UV(d), UV(c), UV(b), UV(a)].map(([u, v]) => [v, u]));
  }
  function raft(a, b, w = 0.1) {
    const d = vsub(b, a), L = vlen(d), ry = Math.atan2(-d[2], d[0]), pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
    g.push((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, ry, 0, pitch); g.box(0, -0.04, 0, L, 0.13, w, C.beam, M.BEAM, { g: 0, r: 0.015 }); g.pop();
  }
  function leanTo(x0, x1, zw, ze, yw, ye) { // lean-to from a wall line (zw, high) out to (ze, low)
    tileQuad([x0, ye, ze], [x1, ye, ze], [x1, yw, zw], [x0, yw, zw]);
    for (let x = x0 + 0.3; x < x1; x += 0.6) raft([x, ye - 0.08, ze], [x, yw - 0.1, zw]);
  }
  function gablePorch(x0, x1, z0, z1, ye, yr) {
    const xm = (x0 + x1) / 2;
    tileQuad([x0, ye, z1], [x0, ye, z0], [xm, yr, z0], [xm, yr, z1], 0, 0);
    tileQuad([x1, ye, z0], [x1, ye, z1], [xm, yr, z1], [xm, yr, z0], 0, 0);
    // carved front gable with a lattice vent
    const zf = z1 - 0.12;
    g.tri([x0 + 0.15, ye + 0.05, zf], [x1 - 0.15, ye + 0.05, zf], [xm, yr - 0.12, zf], C.woodR, M.PLANK);
    for (let i = -3; i <= 3; i++) g.box(xm + i * 0.13, ye + 0.45, zf + 0.02, 0.035, 0.5, 0.03, C.beam, M.WOOD);
    for (let j = 0; j < 4; j++) g.box(xm, ye + 0.25 + j * 0.13, zf + 0.03, 0.85, 0.035, 0.03, C.beam, M.WOOD);
    g.box(xm, ye + 0.02, zf, x1 - x0, 0.14, 0.16, C.beam, M.BEAM, { g: 0, r: 0.02 });
    for (const sgn of [-1, 1]) { const L = Math.hypot((x1 - x0) / 2, yr - ye); g.push(xm + sgn * (x1 - x0) / 4, (ye + yr) / 2, zf + 0.05, 0, 0, -sgn * Math.atan2(yr - ye, (x1 - x0) / 2)); g.box(0, 0, 0, L + 0.2, 0.16, 0.08, C.woodR, M.WOOD, { g: 0, r: 0.02 }); g.pop(); }
    g.ell(xm, yr + 0.05, zf + 0.05, 0.08, 0.14, 0.06, C.woodR, M.WOOD, 10);
  }
  function skirt() {
    const y0 = 2.96, y1s = 2.62, d = 0.7, e = CY + 0.15;
    for (const sg of [-1, 1]) {
      const o = sg * CY, i = sg * (CY - d);
      tileQuad([-e, y1s, i], [e, y1s, i], [e, y0, o], [-e, y0, o]);
      tileQuad([i, y1s, -e], [i, y1s, e], [o, y0, e], [o, y0, -e]);
    }
  }
  function tree(x, y, z) {
    srand(77);
    g.cyl(x, y, z, 0.2, 2.1, 12, [0.36, 0.26, 0.18], M.WOOD, { r2: 0.14 });
    const tips = [];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + rr(-0.3, 0.3), tilt = rr(0.45, 0.95), len = rr(1.2, 1.9), by = y + rr(1.4, 2.05);
      g.cyl(x, by, z, 0.09, len, 7, [0.36, 0.26, 0.18], M.WOOD, { r2: 0.03, ry: -a, rz: -tilt });
      tips.push([x + Math.cos(a) * Math.sin(tilt) * len, by + Math.cos(tilt) * len, z + Math.sin(a) * Math.sin(tilt) * len]);
    }
    for (const t of tips) for (let k = 0; k < 190; k++) {
      const p = [t[0] + rr(-0.95, 0.95), t[1] + rr(-0.55, 0.6), t[2] + rr(-0.95, 0.95)];
      if (Math.abs(p[0]) > CY + 0.2 || Math.abs(p[2]) > CY + 0.2) continue;
      g.leaf(p[0], p[1], p[2], rr(0.13, 0.21), rr(0.07, 0.11), rnd() * TAU, rr(-1.2, 1.2), rnd() < 0.3 ? [0.42, 0.52, 0.16] : [0.22, 0.4, 0.12]);
      if (rnd() < 0.12) g.ell(p[0], p[1] + 0.02, p[2], 0.025, 0.02, 0.025, [0.96, 0.94, 0.84], M.SHEET, 6, { exact: true });
    }
  }
  function wallLantern(x, y, z, ry) {
    g.push(x, y, z, ry);
    g.box(0, 0.12, 0.06, 0.03, 0.03, 0.14, C.metal, M.METAL); g.cyl(0, 0.08, 0.13, 0.004, 0.04, 4, C.metal, M.METAL);
    g.pop();
    WALL_LANTERNS.push([x + Math.sin(ry) * 0.13, y + 0.08, z + Math.cos(ry) * 0.13]);
  }
}
function buildRoof() { const g = new GB(); srand(5); buildRoof.impl(g); return g; }
// the main ring roof lives in its own mesh so it can be hidden for plan views
buildRoof.impl = g => {
  const tileQuad = (a, b, c, d) => {
    if (vcross(vsub(b, a), vsub(d, a))[1] < 0) return tileQuad(b, a, d, c);
    const ev = vnorm(vsub(b, a)); const UV = p => { const q = vsub(p, a); const u = vdot(q, ev), w = vsub(q, vsc(ev, u)); return [u, vlen(w)]; };
    g.quad(a, b, c, d, [1, 1, 1], M.TILE, [UV(a), UV(b), UV(c), UV(d)]);
    const n = vnorm(vcross(vsub(b, a), vsub(d, a))), o = vsc(n, -0.1);
    g.quad(vadd(d, o), vadd(c, o), vadd(b, o), vadd(a, o), C.woodD, M.PLANK, [UV(d), UV(c), UV(b), UV(a)].map(([u, v]) => [v, u]));
  };
  const raft = (a, b, w = 0.1) => { const d = vsub(b, a), L = vlen(d), ry = Math.atan2(-d[2], d[0]), pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
    g.push((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, ry, 0, pitch); g.box(0, -0.04, 0, L, 0.13, w, C.beam, M.BEAM, { g: 0, r: 0.015 }); g.pop(); };
  const O = HS + 0.6, I = CY - 0.55, R = RIDGE.r, H = RIDGE.y, yo = roofH(O, 0), yi = roofH(I, 0);
  for (const [sx, sz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const pt = (u, w, y) => sx ? [sx * w, y, sx * u] : [-sz * u, y, sz * w];
    tileQuad(pt(-O, O, yo), pt(O, O, yo), pt(R, R, H), pt(-R, R, H));
    tileQuad(pt(I, I, yi), pt(-I, I, yi), pt(-R, R, H), pt(R, R, H));
    for (let u = -R + 0.6; u <= R - 0.59; u += 0.6) raft(pt(u, O - 0.05, yo - 0.09), pt(u, R, H - 0.12));
    for (let u = -I + 0.5; u <= I - 0.49; u += 0.6) raft(pt(u, I + 0.05, yi - 0.09), pt(u, R, H - 0.12));
    raft(pt(-O, O, yo - 0.1), pt(-R, R, H - 0.12), 0.16); raft(pt(-I, I, yi - 0.1), pt(-R, R, H - 0.12), 0.16);
    const a = pt(-R, R, H), b = pt(R, R, H);
    g.box((a[0] + b[0]) / 2, H - 0.16, (a[2] + b[2]) / 2, sx ? 0.16 : 2 * R + 0.16, 0.18, sx ? 2 * R + 0.16 : 0.16, C.beam, M.BEAM, { g: sx ? 2 : 0, r: 0.02 });
    g.box((a[0] + b[0]) / 2, H + 0.05, (a[2] + b[2]) / 2, sx ? 0.26 : 2 * R + 0.2, 0.12, sx ? 2 * R + 0.2 : 0.26, [0.55, 0.24, 0.14], M.TILE, { r: 0.05 });
  }
  // chimneys over the kitchen stove and the living-room fireplace
  g.box(-6.2, roofH(-6.2, -8.5) + 0.7, -8.5, 0.6, 2.2, 0.6, [0.62, 0.56, 0.48], M.STONE, { exact: true, r: 0.02 });
  g.box(8.3, roofH(8.3, -7) + 0.6, -7, 0.7, 2.2, 0.9, [0.62, 0.56, 0.48], M.STONE, { exact: true, r: 0.02 });
};
const HOUSE_GB = buildHouse();

function buildBackdrop() { // sky cylinder, drawn around the camera
  const g = new GB(); g.cyl(0, -700, 0, 1700, 1800, 48, [1, 1, 1], M.SKY, { exact: true, caps: true, keepSeg: true }); return g;
}
