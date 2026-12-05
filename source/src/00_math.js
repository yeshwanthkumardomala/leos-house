'use strict';
// ---------- math ----------
const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vsc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vlen = a => Math.hypot(a[0], a[1], a[2]);
const vnorm = a => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

const m4 = () => new Float32Array(16);
function m4mul(o, a, b) {
  const r = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) {
    let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + rr] * b[c * 4 + k];
    r[c * 4 + rr] = s;
  }
  o.set(r); return o;
}
function m4persp(o, fovy, asp, n, f) {
  const t = 1 / Math.tan(fovy / 2); o.fill(0);
  o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
}
function m4ortho(o, l, r, b, t, n, f) {
  o.fill(0); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n);
  o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o;
}
function m4look(o, e, c, u) {
  const z = vnorm(vsub(e, c)); let x = vcross(u, z);
  if (vlen(x) < 1e-5) x = vcross([0, 0, 1], z);
  x = vnorm(x); const y = vcross(z, x);
  o[0] = x[0]; o[1] = y[0]; o[2] = z[0]; o[3] = 0;
  o[4] = x[1]; o[5] = y[1]; o[6] = z[1]; o[7] = 0;
  o[8] = x[2]; o[9] = y[2]; o[10] = z[2]; o[11] = 0;
  o[12] = -vdot(x, e); o[13] = -vdot(y, e); o[14] = -vdot(z, e); o[15] = 1; return o;
}
function m4inv(o, m) {
  const a = m, inv = new Float32Array(16);
  inv[0] = a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];
  inv[4] = -a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];
  inv[8] = a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];
  inv[12] = -a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
  inv[1] = -a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];
  inv[5] = a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];
  inv[9] = -a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];
  inv[13] = a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
  inv[2] = a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];
  inv[6] = -a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];
  inv[10] = a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];
  inv[14] = -a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
  inv[3] = -a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];
  inv[7] = a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];
  inv[11] = -a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];
  inv[15] = a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
  let det = a[0] * inv[0] + a[1] * inv[4] + a[2] * inv[8] + a[3] * inv[12];
  det = det ? 1 / det : 0; for (let i = 0; i < 16; i++) o[i] = inv[i] * det; return o;
}
// model matrix: translate + rotate about Y
function m4model(o, x, y, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry); o.fill(0);
  o[0] = c; o[2] = -s; o[5] = 1; o[8] = s; o[10] = c; o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
}
// rotate a point about Y (same convention as m4model)
const rotY = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return [c * x + s * z, -s * x + c * z]; };

// seeded random
let _seed = 7;
const srand = s => { _seed = s >>> 0 || 1; };
const rnd = () => { _seed ^= _seed << 13; _seed >>>= 0; _seed ^= _seed >>> 17; _seed ^= _seed << 5; _seed >>>= 0; return _seed / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();

// ---------- quaternions (x,y,z,w objects, e.g. CANNON.Quaternion) ----------
function qmat(q) {
  const { x, y, z, w } = q;
  return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y),
    2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x),
    2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
}
const qrot = (q, v) => { const r = qmat(q); return [r[0] * v[0] + r[1] * v[1] + r[2] * v[2], r[3] * v[0] + r[4] * v[1] + r[5] * v[2], r[6] * v[0] + r[7] * v[1] + r[8] * v[2]]; };
const qinv = (q, v) => { const r = qmat(q); return [r[0] * v[0] + r[3] * v[1] + r[6] * v[2], r[1] * v[0] + r[4] * v[1] + r[7] * v[2], r[2] * v[0] + r[5] * v[1] + r[8] * v[2]]; };
// M = T(p) * R(q) * S(s) * T(-off)
function m4trs(o, p, q, s, off) {
  const r = qmat(q);
  o[0] = r[0] * s[0]; o[1] = r[3] * s[0]; o[2] = r[6] * s[0]; o[3] = 0;
  o[4] = r[1] * s[1]; o[5] = r[4] * s[1]; o[6] = r[7] * s[1]; o[7] = 0;
  o[8] = r[2] * s[2]; o[9] = r[5] * s[2]; o[10] = r[8] * s[2]; o[11] = 0;
  o[12] = p[0] - (o[0] * off[0] + o[4] * off[1] + o[8] * off[2]);
  o[13] = p[1] - (o[1] * off[0] + o[5] * off[1] + o[9] * off[2]);
  o[14] = p[2] - (o[2] * off[0] + o[6] * off[1] + o[10] * off[2]); o[15] = 1; return o;
}
const qyaw = q => { const f = qrot(q, [1, 0, 0]); return Math.atan2(-f[2], f[0]); };
const qFromYaw = a => ({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) });
// a unit "segment" model: maps local box (x,z in [-.5,.5], y in [0,1]) onto a→b with thickness t
function m4seg(o, a, b, t) {
  const d = vsub(b, a), L = vlen(d) || 1e-5, y = vsc(d, 1 / L);
  let x = vcross(y, [0, 0, 1]); if (vlen(x) < 1e-4) x = vcross(y, [1, 0, 0]); x = vnorm(x); const z = vcross(x, y);
  o[0] = x[0] * t; o[1] = x[1] * t; o[2] = x[2] * t; o[3] = 0; o[4] = d[0]; o[5] = d[1]; o[6] = d[2]; o[7] = 0;
  o[8] = z[0] * t; o[9] = z[1] * t; o[10] = z[2] * t; o[11] = 0; o[12] = a[0]; o[13] = a[1]; o[14] = a[2]; o[15] = 1; return o;
}
