// ---------- geometry builder ----------
// vertex: pos3 nrm3 col3 uv2 mat1 = 12 floats
const M = {
  PAINT: 0, PLANK: 1, PLASTER: 2, WOOD: 3, BLANKET: 4, RUG: 5, SKY: 6, DARK: 7, FLAME: 8,
  BOOK: 9, MAP: 10, WICKER: 11, CURTAIN: 12, LEAF: 13, PHOTO: 14, PAGE: 15, METAL: 16,
  CLAY: 17, GLOW: 18, SKETCH: 19, STRAW: 20, WOOL: 21, LEATHER: 22, SHEET: 23, BEAM: 24,
  PLAID: 25, DOGFAB: 26, CUSHION: 27, FELT: 28, TILE: 29, STONE: 30, GRASS: 31, BRICK: 32,
  EARTH: 33, WATER: 34, LATERITE: 35, BAMBOO: 36, CANOPY: 37, FALL: 38, RICE: 39
};
const C = { // palette (linear-ish albedo)
  wood: [0.42, 0.24, 0.12], woodD: [0.27, 0.15, 0.08], woodL: [0.56, 0.35, 0.18], woodR: [0.48, 0.25, 0.11],
  plaster: [0.68, 0.60, 0.49], floor: [0.40, 0.22, 0.11], beam: [0.30, 0.17, 0.09],
  green: [0.26, 0.36, 0.22], cream: [0.84, 0.78, 0.66], red: [0.55, 0.16, 0.10],
  metal: [0.12, 0.11, 0.10], brass: [0.55, 0.40, 0.16], clay: [0.62, 0.32, 0.18], leaf: [0.24, 0.42, 0.14],
  wick: [0.62, 0.46, 0.25], straw: [0.80, 0.62, 0.32], leather: [0.42, 0.18, 0.10], scarf: [0.36, 0.44, 0.26]
};

function eulerR(ry = 0, rx = 0, rz = 0) { // R = Ry * Rx * Rz, row-major 3x3
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
  const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx], Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  return m3mul(Ry, m3mul(Rx, Rz));
}
function m3mul(a, b) {
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
}

class GB {
  constructor() { this.v = []; this.idx = []; this.T = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] }; this.st = []; }
  push(tx = 0, ty = 0, tz = 0, ry = 0, rx = 0, rz = 0) {
    this.st.push(this.T); const P = this.T, R = eulerR(ry, rx, rz);
    this.T = { R: m3mul(P.R, R), t: this.ap([tx, ty, tz]) };
  }
  pop() { this.T = this.st.pop(); }
  ap(p) { const R = this.T.R, t = this.T.t; return [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] + t[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] + t[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] + t[2]]; }
  an(n) { const R = this.T.R; return [R[0] * n[0] + R[1] * n[1] + R[2] * n[2], R[3] * n[0] + R[4] * n[1] + R[5] * n[2], R[6] * n[0] + R[7] * n[1] + R[8] * n[2]]; }
  vert(p, n, c, u, v, m) { const P = this.ap(p), N = this.an(n); this.v.push(P[0], P[1], P[2], N[0], N[1], N[2], c[0], c[1], c[2], u, v, m); return this.v.length / 12 - 1; }
  quad(a, b, c, d, col, mat, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], n = null) {
    if (!n) n = vnorm(vcross(vsub(b, a), vsub(d, a)));
    const i0 = this.vert(a, n, col, uv[0][0], uv[0][1], mat), i1 = this.vert(b, n, col, uv[1][0], uv[1][1], mat),
      i2 = this.vert(c, n, col, uv[2][0], uv[2][1], mat), i3 = this.vert(d, n, col, uv[3][0], uv[3][1], mat);
    this.idx.push(i0, i1, i2, i0, i2, i3);
  }
  tri(a, b, c, col, mat, uv = [[0, 0], [1, 0], [0.5, 1]]) {
    const n = vnorm(vcross(vsub(b, a), vsub(c, a)));
    const i0 = this.vert(a, n, col, uv[0][0], uv[0][1], mat), i1 = this.vert(b, n, col, uv[1][0], uv[1][1], mat), i2 = this.vert(c, n, col, uv[2][0], uv[2][1], mat);
    this.idx.push(i0, i1, i2);
  }
  // box centred at c with size w,h,d. Edges are softly rounded unless o.sharp.
  // o: {ry,rx,rz,g(grain axis 0/1/2),exact,uvs,skip:{px,nx,py,ny,pz,nz},r(round radius),sharp}
  box(cx, cy, cz, w, h, d, col, mat, o = {}) {
    this.push(cx, cy, cz, o.ry || 0, o.rx || 0, o.rz || 0);
    const s = [w, h, d], H = [w / 2, h / 2, d / 2];
    const g = o.g !== undefined ? o.g : (w >= h && w >= d ? 0 : h >= d ? 1 : 2);
    const k = o.exact ? 1 : 0.9 + rnd() * 0.2, cc = [col[0] * k, col[1] * k, col[2] * k];
    const ofs = rnd() * 17, us = o.uvs || 1, sk = o.skip || {};
    let r = o.sharp ? 0 : (o.r !== undefined ? o.r : Math.min(0.016, Math.min(w, h, d) * 0.22));
    r = Math.min(r, Math.min(w, h, d) * 0.45); if (Math.min(w, h, d) < 0.014 || Math.max(w, h, d) < 0.03) r = 0;
    const big = Math.max(w, h, d) > 1.2 && r > 0.012;
    const samp = a => r < 0.0012 ? [-H[a], H[a]] : big ? [-H[a], -H[a] + r * 0.3, -H[a] + r, H[a] - r, H[a] - r * 0.3, H[a]] : [-H[a], -H[a] + r, H[a] - r, H[a]];
    const face = (na, sign, key) => {
      if (sk[key]) return;
      const ax = [0, 1, 2].filter(a => a !== na); let a1 = ax[0], a2 = ax[1];
      if (g === a2) { const t = a1; a1 = a2; a2 = t; }
      const S1 = samp(a1), S2 = samp(a2), base = this.v.length / 12, nn = [0, 0, 0]; nn[na] = sign;
      for (let j = 0; j < S2.length; j++) for (let i = 0; i < S1.length; i++) {
        const p = [0, 0, 0]; p[na] = sign * H[na]; p[a1] = S1[i]; p[a2] = S2[j];
        let pr = p, n = nn;
        if (r >= 0.0012) {
          const q = p.map((v, a) => clamp(v, -(H[a] - r), H[a] - r)), dd = vsub(p, q), dl = vlen(dd);
          if (dl > 1e-7) { n = vsc(dd, 1 / dl); pr = vadd(q, vsc(n, r)); }
        }
        this.vert(pr, n, cc, (p[a1] + ofs) * us, (p[a2] + ofs * 0.37) * us, mat);
      }
      const nI = S1.length, a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
      a[a1] = 1; b[a2] = 1; const flip = vdot(vcross(a, b), nn) < 0;
      for (let j = 0; j < S2.length - 1; j++) for (let i = 0; i < nI - 1; i++) {
        const i0 = base + j * nI + i, i1 = i0 + 1, i2 = i0 + nI + 1, i3 = i0 + nI;
        if (flip) this.idx.push(i0, i3, i2, i0, i2, i1); else this.idx.push(i0, i1, i2, i0, i2, i3);
      }
    };
    face(0, 1, 'px'); face(0, -1, 'nx'); face(1, 1, 'py'); face(1, -1, 'ny'); face(2, 1, 'pz'); face(2, -1, 'nz');
    this.pop();
  }
  // parametric surface f(u,v) -> [x,y,z], u,v in 0..1; normals by finite differences (flip with o.flip)
  surface(nu, nv, f, col, mat, o = {}) {
    const base = this.v.length / 12, e = 1e-3, k = o.exact ? 1 : 0.94 + rnd() * 0.12, cc = col.map(c => c * k);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = f(u, v);
      const du = vsub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = vsub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e)));
      let n = vnorm(vcross(du, dv)); if (o.flip) n = vsc(n, -1); if (!isFinite(n[0])) n = [0, 1, 0];
      const uv = o.uv ? o.uv(u, v) : [u, v];
      this.vert(p, n, cc, uv[0], uv[1], mat);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = base + j * (nu + 1) + i, b = a + nu + 1; this.idx.push(a, a + 1, b + 1, a, b + 1, b);
    }
  }
  // vertical cylinder, base at cy. o: {r2 top radius, caps, ry,rx,rz, axisX}
  cyl(cx, cy, cz, r, h, seg, col, mat, o = {}) {
    if (!o.keepSeg && mat !== M.CANOPY && mat !== M.BAMBOO) seg = Math.max(seg, r > 0.1 ? 18 : r > 0.035 ? 12 : seg);
    this.push(cx, cy, cz, o.ry || 0, o.rx || 0, o.rz || 0);
    const r2 = o.r2 !== undefined ? o.r2 : r, k = o.exact ? 1 : 0.92 + rnd() * 0.16, cc = col.map(x => x * k);
    const base = this.v.length / 12, slope = (r - r2) / h;
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * TAU, ca = Math.cos(a), sa = Math.sin(a), n = vnorm([ca, slope, sa]);
      this.vert([ca * r, 0, sa * r], n, cc, a * r, 0, mat); this.vert([ca * r2, h, sa * r2], n, cc, a * r, h, mat);
    }
    for (let i = 0; i < seg; i++) { const a = base + i * 2; this.idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    if (o.caps !== false) {
      for (const [y, rr_, ny] of [[h, r2, 1], [0, r, -1]]) {
        const c0 = this.vert([0, y, 0], [0, ny, 0], cc, 0, 0, mat);
        for (let i = 0; i < seg; i++) {
          const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
          const p0 = this.vert([Math.cos(a0) * rr_, y, Math.sin(a0) * rr_], [0, ny, 0], cc, Math.cos(a0) * rr_, Math.sin(a0) * rr_, mat);
          const p1 = this.vert([Math.cos(a1) * rr_, y, Math.sin(a1) * rr_], [0, ny, 0], cc, Math.cos(a1) * rr_, Math.sin(a1) * rr_, mat);
          this.idx.push(c0, p0, p1);
        }
      }
    }
    this.pop();
  }
  ell(cx, cy, cz, rx, ry, rz, col, mat, seg = 10, o = {}) {
    if (mat !== M.CANOPY && !o.lumpy) { const R = Math.max(rx, ry, rz); seg = Math.max(seg, R > 0.12 ? 16 : R > 0.04 ? 12 : seg); }
    this.push(cx, cy, cz, o.ry || 0, o.rx || 0, o.rz || 0);
    const k = o.exact ? 1 : 0.92 + rnd() * 0.16, cc = col.map(x => x * k), base = this.v.length / 12, rows = Math.max(4, seg >> 1);
    for (let j = 0; j <= rows; j++) {
      const th = j / rows * PI, st = Math.sin(th), ct = Math.cos(th);
      for (let i = 0; i <= seg; i++) {
        const ph = i / seg * TAU, x = Math.cos(ph) * st, z = Math.sin(ph) * st;
        let lump = 1; if (o.lumpy) lump = 1 + (rnd() - 0.5) * o.lumpy;
        this.vert([x * rx * lump, ct * ry * lump, z * rz * lump], vnorm([x / rx, ct / ry, z / rz]), cc, i / seg * 2, j / rows, mat);
      }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
      const a = base + j * (seg + 1) + i, b = a + seg + 1; this.idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
    this.pop();
  }
  // leaf: base at origin of current frame + offset, pointing along direction set by ry/rx
  leaf(x, y, z, len, wid, ry, rx, col, rz = 0) {
    this.push(x, y, z, ry, rx, rz);
    const fold = 0.25 * wid, cc = col.map(c => c * (0.8 + rnd() * 0.4));
    const a = [0, 0, 0], l = [-wid / 2, fold, len * 0.42], t = [0, 0, len], r = [wid / 2, fold, len * 0.42], m = [0, -fold * 0.3, len * 0.45];
    this.tri(a, l, m, cc, M.LEAF, [[0.5, 0], [0, 0.42], [0.5, 0.45]]); this.tri(a, m, r, cc, M.LEAF, [[0.5, 0], [0.5, 0.45], [1, 0.42]]);
    this.tri(l, t, m, cc, M.LEAF, [[0, 0.42], [0.5, 1], [0.5, 0.45]]); this.tri(m, t, r, cc, M.LEAF, [[0.5, 0.45], [0.5, 1], [1, 0.42]]);
    this.pop();
  }
  // a little potted plant / ivy cluster. trail = how far vines hang down
  plant(x, y, z, size, trail = 0, potCol = C.clay, seed = 1) {
    srand(seed);
    this.cyl(x, y, z, size * 0.32, size * 0.42, 12, potCol, M.CLAY, { r2: size * 0.4 });
    this.cyl(x, y + size * 0.42, z, size * 0.42, size * 0.06, 12, potCol.map(c => c * 0.9), M.CLAY);
    const n = Math.round(26 * size / 0.3 + 8);
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, up = rnd();
      const bx = x + Math.cos(a) * size * 0.15 * rnd(), bz = z + Math.sin(a) * size * 0.15 * rnd(), by = y + size * (0.45 + up * 0.5);
      this.leaf(bx, by, bz, size * rr(0.35, 0.6), size * rr(0.22, 0.34), a + rr(-0.4, 0.4), -rr(0.1, 1.1), C.leaf);
    }
    for (let v = 0; v < trail * 6; v++) { // trailing vines
      const a = rnd() * TAU, len = trail * rr(0.5, 1); let px = x + Math.cos(a) * size * 0.38, pz = z + Math.sin(a) * size * 0.38, py = y + size * 0.45;
      const steps = Math.round(len / 0.05);
      for (let s = 0; s < steps; s++) {
        px += Math.cos(a) * 0.012 + rr(-0.01, 0.01); pz += Math.sin(a) * 0.012 + rr(-0.01, 0.01); py -= 0.05;
        this.leaf(px, py, pz, size * 0.28, size * 0.22, a + rr(-1.2, 1.2), rr(-0.6, 0.9), [0.22, 0.40, 0.13]);
      }
    }
  }
}

// upload a GB to GL
function buildMesh(gl, gb) {
  const data = new Float32Array(gb.v), idx = new Uint32Array(gb.idx);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  const st = 48; let off = 0;
  [[0, 3], [1, 3], [2, 3], [3, 2], [4, 1]].forEach(([loc, n]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, st, off); off += n * 4; });
  gl.bindVertexArray(null);
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < data.length; i += 12) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], data[i + k]); mx[k] = Math.max(mx[k], data[i + k]); }
  const pos = new Float32Array(data.length / 4); for (let i = 0, j = 0; i < data.length; i += 12, j += 3) { pos[j] = data[i]; pos[j + 1] = data[i + 1]; pos[j + 2] = data[i + 2]; }
  return { vao, count: idx.length, min: mn, max: mx, pos, idx };
}
