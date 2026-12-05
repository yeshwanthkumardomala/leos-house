// ---------- kitchen things for cooking, and jars with lids that come off ----------
{
  const Z = -HS + 0.15, TOP = 0.885, WT = 0.82;
  const STEEL2 = [0.62, 0.62, 0.6];
  // cooking pot and its lid (the lid is its own thing: lift it off)
  F('k_cookpot', 'Cooking pot', [-5.62, WT, -6.92], 0, g => {
    g.cyl(0, 0, 0, 0.15, 0.16, 20, STEEL2, M.METAL, { caps: false, exact: true }); g.cyl(0, 0.002, 0, 0.15, 0.006, 20, STEEL2, M.METAL, { exact: true });
    g.cyl(0, 0.155, 0, 0.158, 0.012, 20, STEEL2.map(c => c * 0.9), M.METAL, { caps: false, exact: true });
    for (const s of [-1, 1]) g.box(s * 0.18, 0.12, 0, 0.06, 0.018, 0.04, STEEL2.map(c => c * 0.8), M.METAL);
  }, { small: true, phys: { mass: 1.4, shapes: [SB(0, 0.005, 0, 0.3, 0.01, 0.3), SB(-0.145, 0.08, 0, 0.012, 0.16, 0.3), SB(0.145, 0.08, 0, 0.012, 0.16, 0.3), SB(0, 0.08, -0.145, 0.3, 0.16, 0.012), SB(0, 0.08, 0.145, 0.3, 0.16, 0.012)] }, cont: { r: 0.14, h: 0.15, cook: true } });
  F('k_cooklid', 'Pot lid', [-5.62, WT + 0.168, -6.92], 0, g => { g.ell(0, 0, 0, 0.16, 0.025, 0.16, STEEL2, M.METAL, 20); g.ell(0, 0.03, 0, 0.025, 0.018, 0.025, [0.2, 0.15, 0.1], M.WOOD, 10); }, { small: true, phys: { mass: 0.4, shapes: [SB(0, 0.008, 0, 0.3, 0.02, 0.3)] }, lidOf: 'k_cookpot' });
  // kettle (tea), lid on top
  F('k_kettle', 'Kettle', [-5.3, WT, -7.1], 0.6, g => {
    g.surface(16, 8, (u, v) => { const a = u * TAU, r = 0.1 * Math.sin(0.4 + v * 2.2) + 0.02; return [Math.cos(a) * r, v * 0.18, Math.sin(a) * r]; }, BRASS, M.METAL, { exact: true, flip: true });
    g.cyl(0.08, 0.05, 0, 0.018, 0.16, 10, BRASS, M.METAL, { rz: -0.8, r2: 0.012 });
    for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; g.ell(Math.cos(a) * 0.08, 0.2 + Math.sin(a) * 0.09, 0, 0.01, 0.01, 0.01, [0.2, 0.15, 0.1], M.WOOD, 6); }
  }, { small: true, phys: { mass: 0.9, shapes: [SC(0, 0, 0, 0.11, 0.18)] }, cont: { r: 0.06, h: 0.16, cook: true, hidden: true } });
  F('k_kettlelid', 'Kettle lid', [-5.3, WT + 0.185, -7.1], 0, g => { g.cyl(0, 0, 0, 0.05, 0.012, 14, BRASS, M.METAL, { exact: true }); g.ell(0, 0.02, 0, 0.015, 0.015, 0.015, BRASS, M.METAL, 8); }, { small: true, phys: { mass: 0.1 }, lidOf: 'k_kettle' });
  // steel plates stacked on the work table, tumblers for chai
  for (let i = 0; i < 4; i++) F('k_plate' + i, 'Plate', [-6.0, WT + i * 0.017, -6.72], 0, g => { g.cyl(0, 0, 0, 0.12, 0.01, 22, STEEL2, M.METAL, { exact: true }); g.cyl(0, 0.008, 0, 0.13, 0.008, 22, STEEL2.map(c => c * 0.92), M.METAL, { r2: 0.135, caps: false, exact: true }); }, { small: true, phys: { mass: 0.3, shapes: [SB(0, 0.008, 0, 0.26, 0.016, 0.26)] }, cont: { r: 0.11, h: 0.01, plate: true } });
  for (let i = 0; i < 2; i++) F('k_cup' + i, 'Tumbler', [-5.75 + i * 0.1, WT, -6.62], 0, g => { g.cyl(0, 0, 0, 0.032, 0.1, 14, STEEL2, M.METAL, { r2: 0.038, caps: false, exact: true }); g.cyl(0, 0, 0, 0.032, 0.004, 14, STEEL2, M.METAL, { exact: true }); }, { small: true, phys: { mass: 0.12, shapes: [SC(0, 0, 0, 0.036, 0.1)] }, cont: { r: 0.033, h: 0.09, cup: true } });
  // ingredients on the counter: rice, tea, sugar, milk, and the matchbox
  const tin = (g, r, h, col, label) => { g.cyl(0, 0, 0, r, h, 16, col, M.METAL, { exact: true }); g.cyl(0, h * 0.35, 0, r * 1.01, h * 0.3, 16, label, M.PAINT, { caps: false, exact: true }); };
  F('k_rice', 'Rice tin', [-5.28, TOP, Z + 0.45], 0, g => tin(g, 0.09, 0.2, [0.55, 0.55, 0.52], [0.82, 0.78, 0.66]), { small: true, phys: { mass: 2.5, shapes: [SC(0, 0, 0, 0.09, 0.2)] }, ingr: 'rice' });
  F('k_ricelid', 'Tin lid', [-5.28, TOP + 0.2, Z + 0.45], 0, g => g.cyl(0, 0, 0, 0.094, 0.02, 16, [0.5, 0.5, 0.48], M.METAL, { exact: true }), { small: true, phys: { mass: 0.08 }, lidOf: 'k_rice' });
  F('k_tea', 'Tea tin', [-5.2, TOP, Z + 0.18], 0, g => tin(g, 0.05, 0.13, [0.25, 0.32, 0.2], [0.78, 0.6, 0.2]), { small: true, phys: { mass: 0.4, shapes: [SC(0, 0, 0, 0.05, 0.13)] }, ingr: 'tea' });
  F('k_tealid', 'Tin lid', [-5.2, TOP + 0.13, Z + 0.18], 0, g => g.cyl(0, 0, 0, 0.053, 0.016, 14, [0.22, 0.28, 0.18], M.METAL, { exact: true }), { small: true, phys: { mass: 0.04 }, lidOf: 'k_tea' });
  F('k_sugar', 'Sugar jar', [-3.98, TOP, Z + 0.45], 0, g => { g.cyl(0, 0, 0, 0.07, 0.15, 16, [0.92, 0.9, 0.86], M.FELT, { exact: true }); g.cyl(0, 0.0, 0, 0.074, 0.16, 16, [0.7, 0.8, 0.82], M.SHEET, { caps: false, exact: true }); }, { small: true, phys: { mass: 0.8, shapes: [SC(0, 0, 0, 0.074, 0.16)] }, ingr: 'sugar' });
  F('k_sugarlid', 'Jar lid', [-3.98, TOP + 0.16, Z + 0.45], 0, g => g.cyl(0, 0, 0, 0.076, 0.02, 16, [0.55, 0.3, 0.15], M.WOOD, { exact: true }), { small: true, phys: { mass: 0.06 }, lidOf: 'k_sugar' });
  F('k_milk', 'Milk pot', [-4.05, TOP, Z + 0.18], 0, g => { potG(g, 0.07, 0.14, BRASS, M.METAL, 0.8); g.cyl(0, 0.12, 0, 0.055, 0.005, 12, [0.95, 0.94, 0.9], M.SHEET, { exact: true }); }, { small: true, phys: { mass: 1.1, shapes: [SC(0, 0, 0, 0.07, 0.15)] }, ingr: 'milk' });
  F('k_match', 'Matchbox', [-4.55, TOP, Z + 0.55], 0.3, g => { g.box(0, 0.009, 0, 0.055, 0.018, 0.036, [0.8, 0.28, 0.1], M.PAINT, { r: 0.002 }); g.box(0, 0.0185, 0, 0.04, 0.002, 0.024, [0.95, 0.85, 0.3], M.PAINT, { sharp: true }); }, { small: true, phys: { mass: 0.05 } });
  // a jar of laddoos with a lid: take the lid off and tip it, they roll out
  const jarShapes = (r, h) => [SB(0, 0.005, 0, r * 2, 0.01, r * 2), SB(-r + 0.006, h / 2, 0, 0.012, h, r * 2), SB(r - 0.006, h / 2, 0, 0.012, h, r * 2), SB(0, h / 2, -r + 0.006, r * 2, h, 0.012), SB(0, h / 2, r - 0.006, r * 2, h, 0.012)];
  F('k_ljar', 'Laddoo jar', [-8.6, TOP, Z + 0.45], 0, g => { g.cyl(0, 0, 0, 0.085, 0.2, 18, [0.75, 0.85, 0.85], M.SHEET, { caps: false, exact: true }); g.cyl(0, 0.001, 0, 0.085, 0.004, 18, [0.7, 0.8, 0.8], M.SHEET, { exact: true }); },
    { small: true, phys: { mass: 0.6, shapes: jarShapes(0.085, 0.2) } });
  F('k_ljarlid', 'Jar lid', [-8.6, TOP + 0.2, Z + 0.45], 0, g => { g.cyl(0, 0, 0, 0.09, 0.022, 18, [0.6, 0.32, 0.14], M.WOOD, { exact: true }); g.ell(0, 0.03, 0, 0.022, 0.02, 0.022, [0.6, 0.32, 0.14], M.WOOD, 10); }, { small: true, phys: { mass: 0.1 }, lidOf: 'k_ljar' });
  for (let i = 0; i < 6; i++) F('k_laddoo' + i, 'Laddoo', [-8.6 + (i % 3 - 1) * 0.045, TOP + 0.012 + Math.floor(i / 3) * 0.05, Z + 0.45 + (i % 2 ? 0.03 : -0.03)], 0, g => g.ell(0, 0.022, 0, 0.022, 0.022, 0.022, [0.86, 0.6, 0.18], M.WOOL, 10, { lumpy: 0.1 }), { small: true, phys: { mass: 0.03, shapes: [SB(0, 0.022, 0, 0.04, 0.044, 0.04)] } });
  // pickle jars with lids
  for (let i = 0; i < 2; i++) { const x = -7.3 + i * 0.16, z = Z + 0.42 - i * 0.22;
    F('k_pickle' + i, 'Pickle jar', [x, TOP, z], 0, g => { g.cyl(0, 0, 0, 0.065, 0.16, 16, [0.85, 0.8, 0.7], M.CLAY, { exact: true }); g.cyl(0, 0.05, 0, 0.066, 0.07, 16, i ? [0.6, 0.25, 0.1] : [0.55, 0.45, 0.12], M.PAINT, { caps: false, exact: true }); }, { small: true, phys: { mass: 0.7, shapes: [SC(0, 0, 0, 0.065, 0.16)] } });
    F('k_picklelid' + i, 'Jar lid', [x, TOP + 0.16, z], 0, g => { g.cyl(0, 0, 0, 0.068, 0.025, 16, [0.88, 0.85, 0.8], M.CLAY, { exact: true }); g.box(0, 0.012, 0, 0.14, 0.004, 0.02, [0.7, 0.2, 0.1], M.WOOL); }, { small: true, phys: { mass: 0.06 }, lidOf: 'k_pickle' + i });
  }
  // the brass tap over the stone sink (tap it to run water)
  F('k_tap', 'Tap', [-7.9, TOP + 0.09, Z + 0.1], 0, g => { g.ell(0, 0.13, 0.0, 0.03, 0.025, 0.03, BRASS, M.METAL, 10); g.box(0, 0.16, 0.0, 0.05, 0.012, 0.012, BRASS, M.METAL); }, { static: true });
  // ink bottle with a cap in the study
  const INK = at([HS - 0.51, 0, -3.0], EW, -0.5, 0.76, 0.14);
  F('s_ink', 'Ink bottle', INK, 0, g => { g.cyl(0, 0, 0, 0.03, 0.05, 12, [0.15, 0.15, 0.25], M.SHEET, { exact: true }); g.cyl(0, 0.05, 0, 0.012, 0.015, 8, [0.15, 0.15, 0.25], M.SHEET, { exact: true }); }, { small: true, phys: { mass: 0.15, shapes: [SC(0, 0, 0, 0.03, 0.065)] } });
  F('s_inkcap', 'Bottle cap', [INK[0], INK[1] + 0.065, INK[2]], 0, g => g.cyl(0, 0, 0, 0.016, 0.018, 10, [0.1, 0.1, 0.1], M.LEATHER, { exact: true }), { small: true, phys: { mass: 0.01 }, lidOf: 's_ink' });
  // ---- more cooking: dosa tawa and turner, batter, idli steamer, grinding stone, coconut scraper, milk pan, coffee filter ----
  const IRON = [0.16, 0.15, 0.14];
  F('k_tawa', 'Dosa tawa', [-5.9, 0.81, Z + 0.45], 0, g => { g.cyl(0, 0, 0, 0.16, 0.012, 24, IRON, M.METAL, { exact: true }); g.box(0.21, 0.012, 0, 0.12, 0.012, 0.03, IRON, M.METAL); }, { small: true, phys: { mass: 1.8, shapes: [SB(0, 0.006, 0, 0.32, 0.012, 0.32)] }, cont: { r: 0.14, h: 0.012, tawa: true } });
  F('k_turner', 'Dosa turner', [-5.95, WT, -7.24], 0.3, g => { g.box(0, 0.003, 0, 0.09, 0.004, 0.07, STEEL2, M.METAL); g.box(-0.15, 0.01, 0, 0.22, 0.012, 0.018, WD.D, M.WOOD); }, { small: true, phys: { mass: 0.15 } });
  F('k_batter', 'Batter pot', [-6.42, WT, -7.18], 0, g => { g.cyl(0, 0, 0, 0.08, 0.12, 16, STEEL2, M.METAL, { r2: 0.09, caps: false, exact: true }); g.cyl(0, 0.001, 0, 0.08, 0.004, 16, STEEL2, M.METAL, { exact: true }); g.cyl(0, 0.09, 0, 0.083, 0.004, 16, [0.94, 0.92, 0.86], M.SHEET, { exact: true }); g.box(0.05, 0.13, 0, 0.012, 0.16, 0.02, STEEL2, M.METAL, { rz: 0.4 }); },
    { small: true, phys: { mass: 1.2, shapes: [SC(0, 0, 0, 0.085, 0.12)] }, ingr: 'batter' });
  F('k_idli', 'Idli steamer', [-7.2, 0, -7.55], 0, g => { g.cyl(0, 0, 0, 0.13, 0.24, 18, STEEL2, M.METAL, { exact: true }); g.ell(0, 0.245, 0, 0.13, 0.04, 0.13, STEEL2, M.METAL, 16); g.ell(0, 0.29, 0, 0.02, 0.015, 0.02, IRON, M.METAL, 8); },
    { small: true, phys: { mass: 2, shapes: [SC(0, 0, 0, 0.13, 0.28)] }, cont: { r: 0.12, h: 0.22, cook: true, hidden: true } });
  F('k_ammi', 'Grinding stone', [-8.35, 0, -7.35], 0.3, g => { g.box(0, 0.06, 0, 0.62, 0.12, 0.4, [0.34, 0.33, 0.3], M.STONE, { r: 0.03 }); g.box(0, 0.125, 0, 0.5, 0.01, 0.3, [0.4, 0.39, 0.35], M.STONE); }, { solid: true, phys: { mass: 40, shapes: [SB(0, 0.06, 0, 0.62, 0.12, 0.4)] } });
  F('k_roller', 'Grinding roller', [-8.35, 0.13, -7.35], 0.3, g => g.cyl(-0.17, 0.045, 0, 0.045, 0.34, 12, [0.36, 0.35, 0.32], M.STONE, { rz: -PI / 2 }), { small: true, phys: { mass: 4, shapes: [SB(0, 0.045, 0, 0.34, 0.09, 0.09)] } });
  F('k_chutbowl', 'Chutney bowl', [-8.0, 0, -7.0], 0, g => { g.cyl(0, 0, 0, 0.06, 0.05, 14, STEEL2, M.METAL, { r2: 0.08, caps: false, exact: true }); g.cyl(0, 0, 0, 0.06, 0.003, 14, STEEL2, M.METAL, { exact: true }); }, { small: true, phys: { mass: 0.15, shapes: [SC(0, 0, 0, 0.075, 0.05)] }, cont: { r: 0.065, h: 0.04, plate: true } });
  F('k_scraper', 'Coconut scraper', [-7.75, 0, -6.55], 0.8, g => { g.box(0, 0.09, 0, 0.5, 0.04, 0.16, WD.M, M.WOOD, { g: 0 }); for (const x of [-0.2, 0.2]) g.box(x, 0.035, 0, 0.04, 0.07, 0.14, WD.D, M.WOOD); g.box(0.24, 0.16, 0, 0.03, 0.12, 0.03, IRON, M.METAL); g.ell(0.24, 0.23, 0, 0.035, 0.012, 0.035, IRON, M.METAL, 10); },
    { small: true, phys: { mass: 2.5, shapes: [SB(0, 0.07, 0, 0.5, 0.12, 0.16)] } });
  F('k_cocobowl', 'Bowl', [-7.55, 0, -6.25], 0, g => { g.cyl(0, 0, 0, 0.07, 0.06, 14, [0.55, 0.35, 0.2], M.WOOD, { r2: 0.09, caps: false, exact: true }); g.cyl(0, 0, 0, 0.07, 0.004, 14, [0.55, 0.35, 0.2], M.WOOD, { exact: true }); }, { small: true, phys: { mass: 0.2, shapes: [SC(0, 0, 0, 0.085, 0.06)] }, cont: { r: 0.075, h: 0.05, plate: true } });
  F('k_coconut', 'Coconut', [-7.95, 0, -6.15], 0, g => g.ell(0, 0.11, 0, 0.11, 0.11, 0.1, [0.42, 0.32, 0.18], M.WOOL, 14, { lumpy: 0.05 }), { small: true, phys: { mass: 1.2, shapes: [SB(0, 0.11, 0, 0.2, 0.22, 0.2)] } });
  F('k_milkpan', 'Milk pan', [-7.55, 0, -7.65], 0, g => { g.cyl(0, 0, 0, 0.1, 0.11, 18, BRASS, M.METAL, { caps: false, exact: true }); g.cyl(0, 0.001, 0, 0.1, 0.004, 18, BRASS, M.METAL, { exact: true }); g.box(0.16, 0.09, 0, 0.12, 0.015, 0.03, WD.D, M.WOOD); },
    { small: true, phys: { mass: 0.8, shapes: [SB(0, 0.004, 0, 0.2, 0.008, 0.2), SB(-0.095, 0.055, 0, 0.01, 0.11, 0.2), SB(0.095, 0.055, 0, 0.01, 0.11, 0.2), SB(0, 0.055, -0.095, 0.2, 0.11, 0.01), SB(0, 0.055, 0.095, 0.2, 0.11, 0.01)] }, cont: { r: 0.095, h: 0.1, cook: true } });
  F('k_cfilter', 'Coffee filter', [-8.82, TOP, Z + 0.18], 0, g => { g.cyl(0, 0, 0, 0.055, 0.11, 14, STEEL2, M.METAL, { exact: true }); g.cyl(0, 0.11, 0, 0.05, 0.09, 14, STEEL2.map(c => c * 0.95), M.METAL, { exact: true }); g.ell(0, 0.205, 0, 0.05, 0.02, 0.05, STEEL2, M.METAL, 12); },
    { small: true, phys: { mass: 0.5, shapes: [SC(0, 0, 0, 0.055, 0.22)] }, cont: { r: 0.05, h: 0.1, filter: true, hidden: true } });
  F('k_coffee', 'Coffee powder', [-8.5, TOP, Z + 0.16], 0, g => tin(g, 0.045, 0.1, [0.4, 0.25, 0.14], [0.85, 0.75, 0.55]), { small: true, phys: { mass: 0.3, shapes: [SC(0, 0, 0, 0.045, 0.1)] }, ingr: 'coffee' });
  // door mats and bath mats (soft cloth, like the rugs)
  for (const [nm, lb, p, ry, W, L] of [['m_front', 'Door mat', [0, 0, HS + 0.75], 0, 1.1, 0.6], ['m_back', 'Door mat', [0, 0, -HS - 0.75], 0, 1.0, 0.55], ['m_bath', 'Bath mat', [7.6, 0, 7.4], 0, 0.8, 0.5], ['m_ubath', 'Bath mat', [4.4, FL[1], -6.4], WW, 0.8, 0.5]])
    F(nm, lb, p, ry, g => rugFlat(g, W, L), { flat: true, phys: { mass: 1.2, shapes: [SB(0, 0.005, 0, W, 0.01, L)] } });
  // a tiffin carrier on the dining sideboard
  F('d_tiffin', 'Tiffin box', [-1.45, 0.87, -HS + 0.15 + 0.23], 0, g => { for (let i = 0; i < 3; i++) g.cyl(0, i * 0.07, 0, 0.075, 0.068, 16, STEEL2, M.METAL, { exact: true }); for (const s of [-1, 1]) g.box(s * 0.085, 0.13, 0, 0.012, 0.26, 0.02, STEEL2, M.METAL); },
    { small: true, phys: { mass: 0.9, shapes: [SC(0, 0, 0, 0.08, 0.21)] } });
  F('d_tiffinlid', 'Tiffin lid', [-1.45, 0.87 + 0.21, -HS + 0.15 + 0.23], 0, g => { g.ell(0, 0, 0, 0.076, 0.02, 0.076, STEEL2, M.METAL, 16); g.box(0, 0.05, 0, 0.19, 0.012, 0.02, STEEL2, M.METAL); }, { small: true, phys: { mass: 0.12, shapes: [SB(0, 0.01, 0, 0.15, 0.025, 0.15)] }, lidOf: 'd_tiffin' });
}
