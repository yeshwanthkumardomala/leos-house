// ---------- things for making: loose paper (crumple, tear), a dustbin, whiteboard markers and a duster ----------
const BOARD = { lx: -0.9, ly: 1.38, w: 1.1, h: 0.75 };   // whiteboard on Leo's room wall by the door (room-local frame)
const PAPER_N = 4;
const PAPERC = [0.95, 0.94, 0.9];
for (let i = 0; i < PAPER_N; i++) {
  const x = 0.35 + i * 0.07, z = -1.55 + (i % 2) * 0.02;
  def('paper' + i, 'Paper', 'floor', [x, DESK.H + 0.004 + i * 0.003, z], 0.15 * (i - 1.5), g => { g.box(0, 0.001, 0, 0.21, 0.002, 0.297, PAPERC, M.PAGE, { exact: true, sharp: true }); },
    { small: true, paper: { kind: 'sheet', id: i }, phys: { mass: 0.005, shapes: [SB(0, 0.0015, 0, 0.21, 0.003, 0.297, 'soft')] } });
  def('paperball' + i, 'Paper ball', 'floor', [x, DESK.H + 0.05, z], 0, g => { srand(70 + i); g.ell(0, 0.045, 0, 0.045, 0.042, 0.045, PAPERC, M.PAGE, 7, { lumpy: 0.45 }); },
    { small: true, pool: true, paper: { kind: 'ball', id: i }, phys: { mass: 0.005, shapes: [{ t: 'sph', c: [0, 0.045, 0], r: 0.043 }] } });
  for (const s of ['a', 'b']) def('paperhalf' + i + s, 'Torn paper', 'floor', [x, DESK.H + 0.01, z], 0, g => {
    g.box(0, 0.001, 0, 0.21, 0.002, 0.148, PAPERC, M.PAGE, { exact: true, sharp: true });
    for (let k = 0; k < 7; k++) g.box(-0.09 + k * 0.03, 0.001, (s === 'a' ? 1 : -1) * 0.075, 0.03, 0.002, 0.006 + (k % 3) * 0.004, PAPERC, M.PAGE, { exact: true });  // ragged edge
  }, { small: true, pool: true, paper: { kind: 'half', id: i }, phys: { mass: 0.003, shapes: [SB(0, 0.0015, 0, 0.21, 0.003, 0.148, 'soft')] } });
}
// a woven dustbin beside the desk, open at the top so paper balls drop in
def('dustbin', 'Dustbin', 'floor', [1.62, 0, -1.55], 0, g => { srand(5); g.cyl(0, 0, 0, 0.11, 0.3, 16, C.wick, M.WICKER, { caps: false, r2: 0.13 }); g.cyl(0, 0, 0, 0.11, 0.012, 16, C.wick, M.WICKER); },
  { phys: { mass: 0.6, shapes: [SB(0, 0.01, 0, 0.2, 0.02, 0.2), SB(0, 0.15, 0.11, 0.22, 0.3, 0.015), SB(0, 0.15, -0.11, 0.22, 0.3, 0.015), SB(0.11, 0.15, 0, 0.015, 0.3, 0.22), SB(-0.11, 0.15, 0, 0.015, 0.3, 0.22)] } });
// markers and a duster on the board's tray
const MARKC = [[0.08, 0.08, 0.1], [0.12, 0.25, 0.62], [0.72, 0.12, 0.1], [0.12, 0.5, 0.22]];
MARKC.forEach((c, i) => def('marker' + i, ['Black marker', 'Blue marker', 'Red marker', 'Green marker'][i], 'floor', [BOARD.lx - 0.36 + i * 0.07, BOARD.ly - BOARD.h / 2 - 0.035, ROOM.hd - 0.07], PI / 2, g => {
  g.cyl(0, 0.0, 0, 0.009, 0.12, 10, [0.92, 0.92, 0.9], M.PAINT, { r2: 0.009 }); g.cyl(0, 0.1, 0, 0.0095, 0.035, 10, c, M.PAINT, { r2: 0.008 });
}, { small: true, marker: { col: c }, rz: PI / 2, phys: { mass: 0.015 } }));
def('duster', 'Duster', 'floor', [BOARD.lx + 0.3, BOARD.ly - BOARD.h / 2 - 0.035, ROOM.hd - 0.07], 0, g => {
  g.box(0, 0.018, 0, 0.13, 0.025, 0.05, [0.55, 0.38, 0.22], M.WOOD, { r: 0.006 }); g.box(0, 0.003, 0, 0.13, 0.01, 0.05, [0.2, 0.2, 0.24], M.RUG, { r: 0.003 });
}, { small: true, duster: true, phys: { mass: 0.06 } });
