// Minimal WebGL2 engine: quantised meshes, instanced spheres/cylinders, orbit camera.
export const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
};

export const IDENT = new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
export function mat4() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
export function perspective(fov, asp, n, f) {
  const t = 1 / Math.tan(fov / 2), o = mat4();
  o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); o[15] = 0;
  return o;
}
export function lookAt(eye, tgt, up) {
  const z = V3.norm(V3.sub(eye, tgt)), x = V3.norm(V3.cross(up, z)), y = V3.cross(z, x), o = mat4();
  o[0] = x[0]; o[4] = x[1]; o[8] = x[2]; o[1] = y[0]; o[5] = y[1]; o[9] = y[2]; o[2] = z[0]; o[6] = z[1]; o[10] = z[2];
  o[12] = -V3.dot(x, eye); o[13] = -V3.dot(y, eye); o[14] = -V3.dot(z, eye);
  return o;
}
export function mul4(a, b) {
  const o = mat4();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
    o[i * 4 + j] = s;
  }
  return o;
}

function compile(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + src);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  p.u = new Proxy({}, { get: (c, k) => (k in c ? c[k] : (c[k] = gl.getUniformLocation(p, k))) });
  return p;
}

const LIGHT = `
vec3 shade(vec3 base, vec3 N, vec3 Vd, float ao, float gloss){
  vec3 L1=normalize(vec3(0.45,0.78,0.52)), L2=normalize(vec3(-0.7,0.15,0.3));
  float d1=max(dot(N,L1),0.0), d2=max(dot(N,L2),0.0);
  float w=0.5+0.5*dot(N,L1);
  vec3 c=base*(0.26+0.66*d1*ao+0.22*w*ao)+base*0.32*d2*ao;
  vec3 H=normalize(L1+Vd); float sp=pow(max(dot(N,H),0.0),28.0)*gloss;
  float fr=pow(1.0-max(dot(N,Vd),0.0),3.0);
  return c+vec3(sp)*0.55*ao+base*fr*0.35*ao+vec3(0.55,0.72,0.95)*fr*0.10;
}`;

const MESH_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aP2;
layout(location=2) in vec3 aN; layout(location=3) in float aAo; layout(location=4) in float aCol;
uniform mat4 uVP,uM; uniform vec3 uLo,uSc,uOff; uniform float uMorph,uScale,uSwell; uniform vec3 uPiv;
out vec3 vN,vW; out float vAo,vCol;
void main(){
  vec3 p=mix(uLo+aP*uSc, uLo+aP2*uSc, uMorph);
  p=p+normalize(aN)*uSwell;
  p=(p-uPiv)*uScale+uPiv+uOff;
  p=(uM*vec4(p,1.0)).xyz;
  vW=p; vN=normalize(mat3(uM)*aN); vAo=aAo; vCol=aCol;
  gl_Position=uVP*vec4(p,1.0);
}`;
const MESH_FS = `#version 300 es
precision highp float;
in vec3 vN,vW; in float vAo,vCol;
uniform vec3 uPal[16]; uniform float uUsePal;
uniform vec3 uCam,uColor,uTint; uniform float uAlpha,uGloss,uHi,uFade,uClipY,uClipDir,uDim,uTexMode; uniform vec3 uFadeY;
uniform sampler2D uTex; uniform vec4 uTexBox;
out vec4 o;
${LIGHT}
void main(){
  if(uClipDir!=0.0 && (vW.y-uClipY)*uClipDir>0.0) discard;
  vec3 N=normalize(vN); vec3 Vd=normalize(uCam-vW);
  if(!gl_FrontFacing) N=-N;
  vec3 cb=uColor;
  if(uUsePal>1.5){ float d=vCol*255.0; cb = d>250.0 ? uPal[2] : mix(uPal[0],uPal[1],clamp(d/200.0,0.0,1.0)); }
  else if(uUsePal>0.5) cb=uPal[int(vCol*255.0+0.5)];
  vec3 base=mix(cb,uTint,uHi);
  float ao=mix(1.0,vAo,0.85);
  if(uTexMode>0.5){
    vec2 uv=vec2((vW.x-uTexBox.x)/uTexBox.z,(uTexBox.y-vW.y)/uTexBox.w);
    if(uv.x>0.0&&uv.x<1.0&&uv.y>0.0&&uv.y<1.0){
      vec3 t=texture(uTex,uv).rgb;
      float w=smoothstep(0.10,0.55,N.z)*uTexMode;
      base=mix(base,t*t,w);
    }
  }
  vec3 c=shade(base,N,Vd,ao,uGloss);
  c=mix(c,vec3(0.93,0.90,0.95),uDim);
  float a=uAlpha;
  if(uFadeY.z>=0.0) a*=mix(uFadeY.z,1.0,smoothstep(uFadeY.x,uFadeY.y,vW.y));
  if(a<0.99&&uFadeY.z<0.0){ float fr=pow(1.0-max(dot(N,Vd),0.0),1.9); a=clamp(a+fr*(0.30+0.5*a),0.0,1.0); }
  o=vec4(c*uFade,a);
}`;

// instanced: spheres and cylinders for atoms/bonds/pins
const INST_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
layout(location=2) in vec3 iA; layout(location=3) in vec3 iB;
layout(location=4) in vec4 iC; layout(location=5) in float iR;
uniform mat4 uVP; out vec3 vN,vW; out vec4 vC;
void main(){
  vec3 d=iB-iA; float h=length(d);
  vec3 zz = h>1e-6 ? d/h : vec3(0,1,0);
  vec3 up = abs(zz.y)<0.9?vec3(0,1,0):vec3(1,0,0);
  vec3 xx=normalize(cross(up,zz)), yy=cross(zz,xx);
  vec3 lp=vec3(aP.x*iR, aP.y*iR, aP.z*(h>1e-6?h:iR));
  vec3 ln=vec3(aN.x,aN.y,aN.z*(h>1e-6?0.0:1.0));
  vec3 p=iA+xx*lp.x+yy*lp.y+zz*lp.z;
  vN=normalize(xx*ln.x+yy*ln.y+zz*ln.z); vW=p; vC=iC;
  gl_Position=uVP*vec4(p,1.0);
}`;
const INST_FS = `#version 300 es
precision highp float;
in vec3 vN,vW; in vec4 vC; uniform vec3 uCam; uniform float uFade,uAlpha;
out vec4 o;
${LIGHT}
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
  o=vec4(shade(vC.rgb,N,normalize(uCam-vW),1.0,0.9)*uFade, vC.a*uAlpha);
}`;

const LINE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aC;
uniform mat4 uVP; out vec3 vC; out float vT;
void main(){ vC=aC; vT=aP.x*0.0; gl_Position=uVP*vec4(aP,1.0); }`;
const LINE_FS = `#version 300 es
precision highp float; in vec3 vC; uniform float uFade; out vec4 o;
void main(){ o=vec4(vC*uFade,1.0); }`;

function sphereGeom(n = 2) {
  // icosphere
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(V3.norm);
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let i = 0; i < n; i++) {
    const nf = [], mid = new Map();
    const m = (a, b) => {
      const k = Math.min(a, b) * 1e4 + Math.max(a, b);
      if (mid.has(k)) return mid.get(k);
      v.push(V3.norm(V3.mul(V3.add(v[a], v[b]), 0.5))); mid.set(k, v.length - 1); return v.length - 1;
    };
    for (const [a, b, c] of f) { const x = m(a, b), y = m(b, c), z = m(c, a); nf.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); }
    f = nf;
  }
  return { pos: v.flat(), nrm: v.flat(), idx: f.flat() };
}
function cylGeom(seg = 12) {
  const pos = [], nrm = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    pos.push(c, s, 0, c, s, 1); nrm.push(c, s, 0, c, s, 0);
  }
  for (let i = 0; i < seg; i++) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  return { pos, nrm, idx };
}

export class Engine {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl2');
    this.canvas = canvas;
    this.meshProg = compile(gl, MESH_VS, MESH_FS);
    this.instProg = compile(gl, INST_VS, INST_FS);
    this.lineProg = compile(gl, LINE_VS, LINE_FS);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.sph = this.makeShape(sphereGeom(2));
    this.cyl = this.makeShape(cylGeom(10));
    this.cylHi = this.makeShape(cylGeom(44));
    this.bg = [0.965, 0.945, 0.975];
  }
  makeShape(g) {
    const gl = this.gl, o = { n: g.idx.length };
    o.vao = gl.createVertexArray(); gl.bindVertexArray(o.vao);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    const inter = new Float32Array(g.pos.length * 2);
    for (let i = 0; i < g.pos.length / 3; i++) { inter.set(g.pos.slice(i * 3, i * 3 + 3), i * 6); inter.set(g.nrm.slice(i * 3, i * 3 + 3), i * 6 + 3); }
    gl.bufferData(gl.ARRAY_BUFFER, inter, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.idx), gl.STATIC_DRAW);
    // instance buffer
    o.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.ib);
    const stride = 44;
    const at = [[2, 3, 0], [3, 3, 12], [4, 4, 24], [5, 1, 40]];
    for (const [loc, size, off] of at) {
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, 1);
    }
    gl.bindVertexArray(null);
    return o;
  }
  // mesh from packed buffer slice
  mesh(meta, buf) {
    const gl = this.gl, nv = meta.nv, nt = meta.nt;
    let p = meta.off;
    const pos = new Uint16Array(buf, p, nv * 3); p += nv * 6;
    let pos2 = null;
    if (meta.morph) { pos2 = new Uint16Array(buf, p, nv * 3); p += nv * 6; }
    const nrm = new Int8Array(buf, p, nv * 3); p += nv * 3;
    const ao = new Uint8Array(buf, p, nv); p += nv;
    const idx = meta.i32 ? new Uint32Array(buf.slice(p, p + nt * 12)) : new Uint16Array(buf.slice(p, p + nt * 6));
    const o = { lo: meta.lo, sc: meta.sc, n: nt * 3, i32: !!meta.i32, morph: !!meta.morph, col: meta.col };
    o.vao = gl.createVertexArray(); gl.bindVertexArray(o.vao);
    const mk = (data, loc, size, type, norm) => {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0);
    };
    mk(pos, 0, 3, gl.UNSIGNED_SHORT, true);
    mk(pos2 || pos, 1, 3, gl.UNSIGNED_SHORT, true);
    mk(nrm, 2, 3, gl.BYTE, true);
    mk(ao, 3, 1, gl.UNSIGNED_BYTE, true);
    if (Array.isArray(meta.col)) mk(new Uint8Array(meta.col), 4, 1, gl.UNSIGNED_BYTE, true);
    else { gl.disableVertexAttribArray(4); gl.vertexAttrib1f(4, 0); }
    const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    // bounds (approx from quantised extremes)
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) {
      const v = meta.lo[k] + pos[i * 3 + k] / 65535 * meta.sc[k];
      if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v;
    }
    o.min = mn; o.max = mx; o.c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
    o.r = V3.len(V3.sub(mx, o.c));
    return o;
  }
  lines(pts, cols) {
    const gl = this.gl, o = { n: pts.length / 3 };
    o.vao = gl.createVertexArray(); gl.bindVertexArray(o.vao);
    for (const [d, loc] of [[pts, 0], [cols, 1]]) {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    }
    gl.bindVertexArray(null); return o;
  }
  loadTexture(url) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([200, 160, 130]));
    const im = new Image();
    im.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      t.ready = 1;
    };
    im.src = url;
    return t;
  }
  resize() {
    const c = this.canvas, dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    this.gl.viewport(0, 0, c.width, c.height);
    return c.width / Math.max(c.height, 1);
  }
  clear(col) {
    const g = this.gl, c = col || this.bg;
    g.clearColor(c[0], c[1], c[2], 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
  }
  beginMesh(VP, cam) {
    const g = this.gl, p = this.meshProg; g.useProgram(p);
    g.uniformMatrix4fv(p.u.uVP, false, VP); g.uniform3fv(p.u.uCam, cam);
    g.uniform1f(p.u.uMorph, 0); g.uniform1f(p.u.uScale, 1); g.uniform3f(p.u.uPiv, 0, 0, 0);
    g.uniform3f(p.u.uOff, 0, 0, 0); g.uniform1f(p.u.uFade, 1); g.uniform1f(p.u.uClipDir, 0);
    g.uniform1f(p.u.uHi, 0); g.uniform3f(p.u.uTint, 1, 1, 1); g.uniform1f(p.u.uDim, 0); g.uniform1f(p.u.uUsePal, 0); g.uniform1f(p.u.uTexMode, 0); g.uniform1f(p.u.uSwell, 0); g.uniform3f(p.u.uFadeY, 0, 0, -1);
    return p;
  }
  drawMesh(m, opt = {}) {
    const g = this.gl, p = this.meshProg;
    g.uniform3fv(p.u.uLo, m.lo); g.uniform3fv(p.u.uSc, m.sc);
    g.uniform3fv(p.u.uColor, opt.color || [0.8, 0.8, 0.8]);
    g.uniform1f(p.u.uAlpha, opt.alpha == null ? 1 : opt.alpha);
    g.uniform1f(p.u.uGloss, opt.gloss == null ? 0.25 : opt.gloss);
    g.uniform1f(p.u.uMorph, opt.morph || 0);
    g.uniform1f(p.u.uScale, opt.scale == null ? 1 : opt.scale);
    g.uniform3fv(p.u.uPiv, opt.pivot || m.c);
    g.uniform3fv(p.u.uOff, opt.offset || [0, 0, 0]);
    g.uniform1f(p.u.uHi, opt.hi || 0);
    g.uniform1f(p.u.uDim, opt.dim || 0);
    g.uniform3fv(p.u.uTint, opt.tint || [1, 1, 1]);
    g.uniform1f(p.u.uFade, opt.fade == null ? 1 : opt.fade);
    g.uniform1f(p.u.uClipY, opt.clipY || 0);
    g.uniform1f(p.u.uClipDir, opt.clipDir || 0);
    g.uniform1f(p.u.uUsePal, opt.pal ? 1 : 0);
    g.uniformMatrix4fv(p.u.uM, false, opt.M || IDENT);
    g.uniform1f(p.u.uTexMode, opt.tex ? opt.texAmt == null ? 1 : opt.texAmt : 0);
    if (opt.tex) { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, opt.tex); g.uniform1i(p.u.uTex, 0); g.uniform4fv(p.u.uTexBox, opt.texBox); }
    g.uniform1f(p.u.uSwell, opt.swell || 0);
    g.uniform3fv(p.u.uFadeY, opt.fadeY || [0, 0, -1]);
    if (opt.pal) g.uniform3fv(p.u.uPal, opt.pal);
    g.bindVertexArray(m.vao);
    g.drawElements(g.TRIANGLES, m.n, m.i32 ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, 0);
  }
  drawInstances(shape, data, VP, cam, fade = 1, alpha = 1) {
    if (!data.length) return;
    const g = this.gl, p = this.instProg; g.useProgram(p);
    g.uniformMatrix4fv(p.u.uVP, false, VP); g.uniform3fv(p.u.uCam, cam);
    g.uniform1f(p.u.uFade, fade); g.uniform1f(p.u.uAlpha, alpha);
    g.bindVertexArray(shape.vao); g.bindBuffer(g.ARRAY_BUFFER, shape.ib);
    g.bufferData(g.ARRAY_BUFFER, data instanceof Float32Array ? data : new Float32Array(data), g.DYNAMIC_DRAW);
    g.drawElementsInstanced(g.TRIANGLES, shape.n, g.UNSIGNED_SHORT, 0, (data.length / 11) | 0);
  }
  drawLines(o, VP, fade = 1) {
    const g = this.gl, p = this.lineProg; g.useProgram(p);
    g.uniformMatrix4fv(p.u.uVP, false, VP); g.uniform1f(p.u.uFade, fade);
    g.bindVertexArray(o.vao); g.drawArrays(g.LINES, 0, o.n);
  }
}

// Orbit camera with smooth goal following
export class Camera {
  constructor(target, dist, yaw = 0, pitch = 0) {
    this.t = target.slice(); this.d = dist; this.yaw = yaw; this.pitch = pitch;
    this.gt = target.slice(); this.gd = dist; this.gyaw = yaw; this.gpitch = pitch; this.fov = 0.72; this.gfov = 0.72;
  }
  goto(t, d, yaw, pitch, fov) {
    if (t) this.gt = t.slice(); if (d != null) this.gd = d;
    if (yaw != null) this.gyaw = yaw; if (pitch != null) this.gpitch = pitch;
    if (fov != null) this.gfov = fov;
  }
  snap() { this.t = this.gt.slice(); this.d = this.gd; this.yaw = this.gyaw; this.pitch = this.gpitch; this.fov = this.gfov; }
  step(k = 0.12) {
    this.t = V3.lerp(this.t, this.gt, k);
    this.d += (this.gd - this.d) * k;
    this.fov += (this.gfov - this.fov) * k;
    let dy = this.gyaw - this.yaw;
    while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    this.yaw += dy * k; this.pitch += (this.gpitch - this.pitch) * k;
  }
  eye() {
    const cp = Math.cos(this.pitch);
    return [this.t[0] + this.d * Math.sin(this.yaw) * cp, this.t[1] + this.d * Math.sin(this.pitch), this.t[2] + this.d * Math.cos(this.yaw) * cp];
  }
  right() { return [Math.cos(this.yaw), 0, -Math.sin(this.yaw)]; }
  vp(asp, near, far) {
    let e = this.eye(), t = this.t;
    const px = (this.pan || 0) * this.d, py = (this.panY || 0) * this.d;
    if (px || py) { const r = this.right(); const o = [r[0] * px, py, r[2] * px]; e = V3.add(e, o); t = V3.add(t, o); }
    return { VP: mul4(perspective(this.fov, asp, near || this.d * 0.02, far || this.d * 12), lookAt(e, t, [0, 1, 0])), eye: e };
  }
  attach(el, onChange) {
    let dragging = false, lx = 0, ly = 0, pinch = 0;
    const down = e => { dragging = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture?.(e.pointerId); };
    const move = e => {
      if (!dragging) return;
      this.gyaw -= (e.clientX - lx) * 0.008; this.gpitch = Math.max(-1.35, Math.min(1.35, this.gpitch + (e.clientY - ly) * 0.008));
      lx = e.clientX; ly = e.clientY; onChange && onChange();
    };
    const up = () => { dragging = false; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); this.gd = Math.max(this.minD || 0.2, Math.min(this.maxD || 1e4, this.gd * Math.exp(e.deltaY * 0.0012))); onChange && onChange(); }, { passive: false });
    let tdist = 0;
    el.addEventListener('touchmove', e => {
      if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (tdist) this.gd = Math.max(this.minD || 0.2, Math.min(this.maxD || 1e4, this.gd * tdist / d));
        tdist = d; dragging = false;
      }
    }, { passive: true });
    el.addEventListener('touchend', () => { tdist = 0; });
    this.dragging = () => dragging;
  }
}

export function project(p, VP, w, h) {
  const x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12];
  const y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13];
  const wq = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
  if (wq <= 0) return null;
  return [(x / wq * 0.5 + 0.5) * w, (0.5 - y / wq * 0.5) * h, wq];
}

function b64buf(txt) {
  const i = txt.indexOf('"'), j = txt.lastIndexOf('"');
  const s = txt.slice(i + 1, j);
  const n = s.length, out = new Uint8Array((n * 3) >> 2);
  const bin = atob(s);
  const u = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
  return u.buffer;
}
export async function fetchBuf(url, onProgress) {
  if (url.endsWith('.b.js')) {
    const r = await fetch(url);
    const total = +r.headers.get('content-length') || 0;
    if (!r.body) return b64buf(await r.text());
    const reader = r.body.getReader(), dec = new TextDecoder();
    let txt = '', got = 0;
    for (; ;) {
      const { done, value } = await reader.read(); if (done) break;
      got += value.length; txt += dec.decode(value, { stream: true });
      onProgress && onProgress(got, total);
    }
    txt += dec.decode();
    return b64buf(txt);
  }
  const r = await fetch(url);
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !onProgress) { const b = await r.arrayBuffer(); onProgress && onProgress(b.byteLength, total || b.byteLength); return b; }
  const reader = r.body.getReader(); const chunks = []; let got = 0;
  for (; ;) {
    const { done, value } = await reader.read(); if (done) break;
    chunks.push(value); got += value.length; onProgress(got, total);
  }
  const out = new Uint8Array(got); let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out.buffer;
}
