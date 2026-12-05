// ---------- cloth (the bed blanket) ----------
// physics settings anyone can tune (see the Physics section): real-world values by default
const SIM = { g: 9.81, clothW: 1, clothStiff: 1, clothStretch: 0 };
class Cloth {
  constructor(nx, ny, sx, sy, col, mat, uvFit = null) {
    this.nx = nx; this.ny = ny; this.n = nx * ny; this.sx = sx; this.sy = sy;
    this.p = new Float32Array(this.n * 3); this.q = new Float32Array(this.n * 3);
    this.grab = -1; this.target = [0, 0, 0]; this.r = 0.014; this.damp = 0.985; this.pin = new Uint8Array(this.n); this.pinPos = new Float32Array(this.n * 3); this.wind = [0, 0, 0]; this.windK = 0; this.stretch = 1;
    const cons = [], add = (a, b, k) => cons.push([a, b, k]);
    const id = (i, j) => j * nx + i;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i < nx - 1) add(id(i, j), id(i + 1, j), 1); if (j < ny - 1) add(id(i, j), id(i, j + 1), 1);
      if (i < nx - 1 && j < ny - 1) { add(id(i, j), id(i + 1, j + 1), 0.9); add(id(i + 1, j), id(i, j + 1), 0.9); }
      if (i < nx - 2) add(id(i, j), id(i + 2, j), 0.25); if (j < ny - 2) add(id(i, j), id(i, j + 2), 0.25);
    }
    this.ca = new Int32Array(cons.map(c => c[0])); this.cb = new Int32Array(cons.map(c => c[1]));
    this.ck = new Float32Array(cons.map(c => c[2])); this.cr = new Float32Array(cons.length);
    const du = sx / (nx - 1), dv = sy / (ny - 1);
    for (let c = 0; c < cons.length; c++) {
      const a = this.ca[c], b = this.cb[c], ai = a % nx, aj = (a / nx) | 0, bi = b % nx, bj = (b / nx) | 0;
      this.cr[c] = Math.hypot((bi - ai) * du, (bj - aj) * dv);
    }
    // GPU buffers
    this.dyn = new Float32Array(this.n * 6);
    const st = new Float32Array(this.n * 6), idx = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = id(i, j) * 6; st[k] = col[0]; st[k + 1] = col[1]; st[k + 2] = col[2]; st[k + 3] = uvFit ? i / (nx - 1) * uvFit[0] : i * du; st[k + 4] = uvFit ? j / (ny - 1) * uvFit[1] : j * dv; st[k + 5] = mat;
      if (i < nx - 1 && j < ny - 1) idx.push(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1));
    }
    this.idx = new Uint32Array(idx);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, this.dyn, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    const sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, st, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 24, 12);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 24, 20);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null); this.count = this.idx.length;
  }
  // lay flat in a frame: origin o, axis along u = ax, along v = az (both world dirs)
  layFlat(o, ax, az) {
    const du = this.sx / (this.nx - 1), dv = this.sy / (this.ny - 1);
    for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) {
      const k = (j * this.nx + i) * 3, u = i * du, v = j * dv;
      this.p[k] = o[0] + ax[0] * u + az[0] * v; this.p[k + 1] = o[1] + ax[1] * u + az[1] * v; this.p[k + 2] = o[2] + ax[2] * u + az[2] * v;
    }
    this.q.set(this.p);
  }
  pinTo(i, x, y, z) { this.pin[i] = 1; this.pinPos[i * 3] = x; this.pinPos[i * 3 + 1] = y; this.pinPos[i * 3 + 2] = z; }
  step(dt, collide, iters = 6, time = 0) {
    const p = this.p, q = this.q, n = this.n, g = -SIM.g * SIM.clothW * dt * dt, damp = this.damp, W = this.wind, wk = this.windK * dt * dt;
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      if (this.pin[i]) { p[k] = q[k] = this.pinPos[k]; p[k + 1] = q[k + 1] = this.pinPos[k + 1]; p[k + 2] = q[k + 2] = this.pinPos[k + 2]; continue; }
      let gx = 0, gy = g, gz = 0;
      if (wk) { const ph = Math.sin(time * 2.3 + i * 0.37) * 0.5 + Math.sin(time * 5.1 + i * 0.13) * 0.3 + 0.8; gx += W[0] * wk * ph; gy += W[1] * wk * ph; gz += W[2] * wk * ph; }
      const vx = (p[k] - q[k]) * damp, vy = (p[k + 1] - q[k + 1]) * damp, vz = (p[k + 2] - q[k + 2]) * damp;
      q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; p[k] += vx + gx; p[k + 1] += vy + gy; p[k + 2] += vz + gz;
    }
    const G = this.grab, T = this.target;
    for (let it = 0; it < iters; it++) {
      if (G >= 0) { p[G * 3] = T[0]; p[G * 3 + 1] = T[1]; p[G * 3 + 2] = T[2]; }
      for (let c = 0; c < this.ca.length; c++) {
        const a = this.ca[c] * 3, b = this.cb[c] * 3;
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, rest = this.cr[c] * (1 + SIM.clothStretch);
        const k = Math.min(1, this.ck[c] * SIM.clothStiff);
        if (k < 0.5 && len < rest) continue; // bending only resists stretching apart
        let wa = this.pin[a / 3] ? 0 : 0.5, wb = this.pin[b / 3] ? 0 : 0.5; if (a === G * 3) { wa = 0; wb = 1; } else if (b === G * 3) { wa = 1; wb = 0; }
        if (wa + wb === 0) continue; const tw = wa + wb; wa /= tw; wb /= tw;
        const d = (len - rest) / len * k;
        p[a] += dx * d * wa; p[a + 1] += dy * d * wa; p[a + 2] += dz * d * wa;
        p[b] -= dx * d * wb; p[b + 1] -= dy * d * wb; p[b + 2] -= dz * d * wb;
      }
      if (it % 2 === 1 || it === iters - 1) for (let i = 0; i < n; i++) if (!this.pin[i]) collide(p, q, i * 3, this.r);
    }
    if (G >= 0) { p[G * 3] = T[0]; p[G * 3 + 1] = T[1]; p[G * 3 + 2] = T[2]; q[G * 3] = T[0]; q[G * 3 + 1] = T[1]; q[G * 3 + 2] = T[2]; }
  }
  upload() {
    const p = this.p, d = this.dyn, nx = this.nx, ny = this.ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = (j * nx + i), i0 = Math.max(0, i - 1), i1 = Math.min(nx - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(ny - 1, j + 1);
      const a = (j * nx + i0) * 3, b = (j * nx + i1) * 3, c = (j0 * nx + i) * 3, e = (j1 * nx + i) * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[e] - p[c], vy = p[e + 1] - p[c + 1], vz = p[e + 2] - p[c + 2];
      let nxv = uy * vz - uz * vy, nyv = uz * vx - ux * vz, nzv = ux * vy - uy * vx; const l = Math.hypot(nxv, nyv, nzv) || 1;
      d[k * 6] = p[k * 3]; d[k * 6 + 1] = p[k * 3 + 1]; d[k * 6 + 2] = p[k * 3 + 2];
      d[k * 6 + 3] = -nxv / l; d[k * 6 + 4] = -nyv / l; d[k * 6 + 5] = -nzv / l;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d);
  }
  pick(ro, rd) { // ray vs triangles, returns {t, i}
    let best = null; const p = this.p, idx = this.idx;
    for (let k = 0; k < idx.length; k += 3) {
      const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3;
      const A = [p[a], p[a + 1], p[a + 2]], e1 = [p[b] - A[0], p[b + 1] - A[1], p[b + 2] - A[2]], e2 = [p[c] - A[0], p[c + 1] - A[1], p[c + 2] - A[2]];
      const h = vcross(rd, e2), det = vdot(e1, h); if (Math.abs(det) < 1e-9) continue;
      const f = 1 / det, s = vsub(ro, A), u = f * vdot(s, h); if (u < 0 || u > 1) continue;
      const qq = vcross(s, e1), v = f * vdot(rd, qq); if (v < 0 || u + v > 1) continue;
      const t = f * vdot(e2, qq); if (t > 0.01 && (!best || t < best.t)) best = { t, tri: [idx[k], idx[k + 1], idx[k + 2]], u, v };
    }
    if (!best) return null;
    const hit = vadd(ro, vsc(rd, best.t)); let bi = best.tri[0], bd = 1e9;
    for (const i of best.tri) { const d = vlen(vsub(hit, [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])); if (d < bd) { bd = d; bi = i; } }
    return { t: best.t, i: bi, hit };
  }
  centroid() { let x = 0, y = 0, z = 0; for (let i = 0; i < this.n; i++) { x += this.p[i * 3]; y += this.p[i * 3 + 1]; z += this.p[i * 3 + 2]; } return [x / this.n, y / this.n, z / this.n]; }
}
