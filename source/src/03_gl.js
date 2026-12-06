// ---------- GL helpers ----------
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
if (!gl) throw new Error('This room needs WebGL2. Try a recent Chrome, Edge, Firefox or Safari.');
const hasFloat = !!gl.getExtension('EXT_color_buffer_float');

const PAR = gl.getExtension('KHR_parallel_shader_compile'), PROGS = [];
function compile(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); s.src = src; return s; }
function checkProg(P) { if (P.ok) return; P.ok = true; const p = P.p;
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { for (const s of P.sh) if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const e = gl.getShaderInfoLog(s); console.error(e, s.src.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n')); throw new Error('Shader error: ' + e); }
    throw new Error('Link error: ' + gl.getProgramInfoLog(p)); } }
// wait (without freezing the page) until the GPU driver has finished compiling every shader
async function shadersReady(onTick) { if (!PAR) { for (const P of PROGS) checkProg(P); return; } const t0 = performance.now();
  while (PROGS.some(P => !gl.getProgramParameter(P.p, PAR.COMPLETION_STATUS_KHR)) && performance.now() - t0 < 20000) { if (onTick) onTick(PROGS.filter(P => gl.getProgramParameter(P.p, PAR.COMPLETION_STATUS_KHR)).length / PROGS.length); await new Promise(r => setTimeout(r, 30)); }
  for (const P of PROGS) checkProg(P); }
function program(vs, fs) {
  const sh = [compile(gl.VERTEX_SHADER, vs), compile(gl.FRAGMENT_SHADER, fs)], p = gl.createProgram(); gl.attachShader(p, sh[0]); gl.attachShader(p, sh[1]); gl.linkProgram(p);
  const P = { p, sh, ok: false }; PROGS.push(P);
  const cache = {};
  const loc = n => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n)));
  return {
    p, use() { if (!P.ok) checkProg(P); gl.useProgram(p); return this; },
    f(n, ...v) { const l = loc(n); if (l === null) return this; if (v.length === 1) gl.uniform1f(l, v[0]); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]); else gl.uniform4f(l, v[0], v[1], v[2], v[3]); return this; },
    v3(n, a) { const l = loc(n); if (l !== null) gl.uniform3f(l, a[0], a[1], a[2]); return this; },
    i(n, v) { const l = loc(n); if (l !== null) gl.uniform1i(l, v); return this; },
    v3v(n, a) { const l = loc(n); if (l !== null) gl.uniform3fv(l, a); return this; },
    m(n, a) { const l = loc(n); if (l !== null) gl.uniformMatrix4fv(l, false, a); return this; }
  };
}
function tex(w, h, ifmt, fmt, type, filter = gl.LINEAR) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function fbo(color, depth) {
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
  if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  if (!color) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f;
}

const progMain = program(VS_MAIN, FS_MAIN);
const progShadow = program(VS_SHADOW, FS_SHADOW);
const progFinal = program(VS_QUAD, FS_FINAL);
const progKuw = program(VS_QUAD, FS_KUW);
const progPt = program(VS_PT, FS_PT);
const progDof = program(VS_QUAD, FS_DOF);
const progMB = program(VS_QUAD, FS_MB);
const progShaft = program(VS_QUAD, FS_SHAFT);
const progShBlur = program(VS_QUAD, FS_SHBLUR);
const progDown = program(VS_QUAD, FS_DOWN);
// the surface-detail texture, made once on the GPU (tileable, mip-mapped, sharp at grazing angles)
const DET = (() => {
  const N = 512, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  const p = program(VS_QUAD, FS_DETAIL); p.use().f('uN', N); gl.viewport(0, 0, N, N); gl.bindVertexArray(gl.createVertexArray()); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f);
  gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return t;
})();
const progUp = program(VS_QUAD, FS_UP);
const progAO = program(VS_QUAD, FS_SSAO);
const emptyVAO = gl.createVertexArray();
const MAX_MSAA = hasFloat ? Math.min(4, gl.getParameter(gl.MAX_SAMPLES) | 0) : 0;
const BLOOM_LV = 6;

// render targets. The scene is drawn into a 4× multisampled buffer, then resolved (colour and depth) for the paint passes.
const RT = { w: 0, h: 0, ms: -1 };
const hdrTex = (w, h, f = gl.LINEAR) => hasFloat ? tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, f) : tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, f);
function makeTargets(w, h, ms) {
  ms = Math.min(ms | 0, MAX_MSAA); if (ms < 2) ms = 0;
  if (RT.w === w && RT.h === h && RT.ms === ms) return;
  for (const k of ['color', 'depth', 'paint', 'lens', 'sh1', 'sh2', 'ao1', 'ao2']) if (RT[k]) gl.deleteTexture(RT[k]);
  for (const k of ['scene', 'fp', 'fl', 'fs1', 'fs2', 'msF', 'fa1', 'fa2']) if (RT[k]) gl.deleteFramebuffer(RT[k]);
  for (const k of ['msC', 'msD']) if (RT[k]) gl.deleteRenderbuffer(RT[k]);
  if (RT.bl) for (const l of RT.bl) { gl.deleteTexture(l.t); gl.deleteFramebuffer(l.f); }
  RT.w = w; RT.h = h; RT.ms = ms;
  RT.color = hdrTex(w, h);
  RT.depth = tex(w, h, gl.DEPTH_COMPONENT32F, gl.DEPTH_COMPONENT, gl.FLOAT, gl.NEAREST);
  RT.scene = fbo(RT.color, RT.depth);
  RT.msF = null; RT.msC = null; RT.msD = null;
  if (ms) {
    RT.msC = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, RT.msC); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, hasFloat ? gl.RGBA16F : gl.RGBA8, w, h);
    RT.msD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, RT.msD); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT32F, w, h);
    RT.msF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, RT.msF);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, RT.msC);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, RT.msD);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteFramebuffer(RT.msF); RT.msF = null; RT.ms = 0; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  RT.paint = hdrTex(w, h); RT.fp = fbo(RT.paint);
  RT.lens = hdrTex(w, h); RT.fl = fbo(RT.lens);
  const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1); RT.hw = hw; RT.hh = hh;
  RT.sh1 = hdrTex(hw, hh); RT.fs1 = fbo(RT.sh1); RT.sh2 = hdrTex(hw, hh); RT.fs2 = fbo(RT.sh2);
  RT.ao1 = tex(hw, hh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); RT.fa1 = fbo(RT.ao1); RT.ao2 = tex(hw, hh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); RT.fa2 = fbo(RT.ao2);
  RT.bl = []; for (let i = 1; i <= BLOOM_LV; i++) { const bw = Math.max(1, w >> i), bh = Math.max(1, h >> i), t = hdrTex(bw, bh); RT.bl.push({ t, f: fbo(t), w: bw, h: bh }); }
}
// where the scene is drawn: the multisampled buffer if there is one
const sceneFB = () => RT.msF || RT.scene;
function resolveScene() {
  if (!RT.msF) return;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, RT.msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, RT.scene);
  gl.blitFramebuffer(0, 0, RT.w, RT.h, 0, 0, RT.w, RT.h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
  gl.blitFramebuffer(0, 0, RT.w, RT.h, 0, 0, RT.w, RT.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
}
const SM = { size: 0 };
function makeShadow(size) {
  if (SM.size === size) return;
  if (SM.tex) { gl.deleteTexture(SM.tex); gl.deleteFramebuffer(SM.fb); }
  SM.size = size;
  SM.tex = tex(size, size, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  SM.fb = fbo(null, SM.tex);
}
