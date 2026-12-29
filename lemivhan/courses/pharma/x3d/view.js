// מסך התלת-ממד של התרופות. נפתח מעל השיעור, ונטען רק כשפותחים אותו.
import { Engine, Camera, V3, project, fetchBuf, mat4, IDENT } from './gl.js';
import { DRUGS, SYS, BASE, ORGANCOL, ORGANHE } from '../drugs.js';
const HERE = new URL('.', import.meta.url).href;
const HTML = `<div id="stage">
  <canvas id="gl"></canvas>
  <div id="vign"></div>
  <div id="labels"></div>
  <div id="cap" hidden></div>
</div>
<div id="top">
  <div id="brand"><button id="x3x" type="button">חזרה לשיעור</button><b>תרופות מבפנים</b></div>
  <div id="chips" role="tablist"></div>
</div>
<div id="tog"></div>
<button id="burger">⇕</button>
<div id="hint">גרירה לסיבוב · גלגלת לזום</div>
<div id="panel"></div>
<section id="vit" hidden>
  <h3><span>סימנים חיוניים</span><span id="vstate">בסיס</span></h3>
  <div id="vrows"></div>
  <canvas id="phys" width="520" height="210"></canvas>
  <div id="giveWrap"><button id="give">תן את התרופה</button></div>
</section>
<div id="load">
  <p id="pmsg">טוען מודל אנטומי…</p>
  <p style="font-size:11.5px;color:#6a5870;max-width:330px;text-align:center">BodyParts3D © Database Center for Life Science · CC BY 4.0 · מבנים מ-RCSB PDB</p>
  <div id="pbar"><i></i></div>
</div>
`;
let dlg = null, app = null;
export function open(id) {
  if (!dlg) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'view.css'; document.head.append(l);
    dlg = document.createElement('dialog'); dlg.className = 'x3d'; dlg.setAttribute('aria-label', 'תרופות בתלת־ממד'); dlg.innerHTML = HTML; document.body.append(dlg);
    dlg.addEventListener('close', () => { app?.close(); document.documentElement.style.overflow = ''; });
    dlg.querySelector('#x3x').onclick = () => dlg.close();
  }
  document.documentElement.style.overflow = 'hidden'; dlg.showModal();
  try { app ??= create(dlg); } catch (e) { console.error(e); dlg.querySelector('#pmsg').textContent = 'הדפדפן הזה לא תומך בתצוגת תלת־ממד.'; return; }
  app.open(id);
}
function create(root) {

const $ = s => root.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hex2 = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const lerp = (a, b, t) => a + (b - a) * t;

const ATOM = { C: [0.56, 0.60, 0.68], N: [0.27, 0.47, 0.92], O: [0.93, 0.30, 0.26], S: [0.95, 0.80, 0.26], P: [0.96, 0.58, 0.22], F: [0.55, 0.90, 0.45], CL: [0.45, 0.88, 0.40], ZN: [0.65, 0.65, 0.75], MG: [0.50, 0.85, 0.62], FE: [0.85, 0.45, 0.25] };
const CHHUE = [[0.90, 0.44, 0.38], [0.42, 0.66, 0.90], [0.74, 0.56, 0.90], [0.46, 0.82, 0.64]];
const SSPAL = (() => { const o = []; for (let c = 0; c < 4; c++) { const h = CHHUE[c];
  o.push(h[0], h[1], h[2]); o.push(h[0] * .78 + .14, h[1] * .78 + .14, h[2] * .78 + .06);
  o.push(.70, .74, .80); o.push(.5, .5, .5); } return o; })();
const CHPAL = [[0.62, 0.70, 0.82], [0.40, 0.66, 0.84], [0.72, 0.56, 0.84], [0.48, 0.80, 0.63], [0.88, 0.72, 0.44], [0.42, 0.78, 0.78]];
const RFAM = [[/^α/, '#ff9b5c', 'אלפא אדרנרגי'], [/^β/, '#ff6b4a', 'בטא אדרנרגי'], [/^M\d?/, '#49c0b4', 'מוסקריני'], [/^N[NM]?|^nico/i, '#4ad4ff', 'ניקוטיני'], [/COX|AChE|GR|CYP/, '#c99bf0', 'אנזים / רצפטור גרעיני'], [/.*/, '#9fb0c4', 'אחר']];
const rfam = r => RFAM.find(q => q[0].test(r)) || RFAM[RFAM.length - 1];
const STAGES = ['הגוף', 'האיבר', 'המבנה', 'כיס הקישור', 'התסמינים', 'שאלות'];

const eng = new Engine($('#gl'));
const camBody = new Camera([0, 8.5, 0], 26, 0, 0.04);
const camMol = new Camera([0, 0, 0], 12, 0, 0.05);
camBody.minD = 1.2; camBody.maxD = 46; camMol.minD = 0.7; camMol.maxD = 60;

const S = {
  body: null, bodyB: null, drug: DRUGS[0], prot: null, stage: 0, mode: 'body', fade: 1,
  give: 0, vit: { ...BASE }, tgt: { ...BASE }, story: 0, labels: [], t0: performance.now(),
  showRibbon: true, showSurface: true, focus: null, morph: 0, morphT: 0, busy: false, trace: []
};
let acc = SYS.chol.c;

/* ------------------------------------------------------------------ loading */
const prog = (msg, f) => { $('#pmsg').textContent = msg; $('#pbar i').style.width = (f * 100).toFixed(0) + '%'; };

async function loadBody() {
  const meta = await (await fetch(HERE+'body.json')).json();
  const a = await fetchBuf(HERE+'body.b.js', (g, t) => prog('טוען מודל אנטומי…', 0.08 + 0.55 * (t ? g / t : 0)));
  S.body = {}; S.meta = meta;
  for (const k in meta) if (meta[k].g === 'a') S.body[k] = eng.mesh(meta[k], a);
  prog('מכין את הסצנה…', 0.7);
  (async () => {
    const b = await fetchBuf(HERE+'body2.b.js');
    for (const k in meta) if (meta[k].g === 'b') S.body[k] = eng.mesh(meta[k], b);
    S.deep = true;
  })();
}
const protCache = {};
async function loadProt(id) {
  if (protCache[id]) return protCache[id];
  const j = await (await fetch(`${HERE}p_${id}.json`)).json();
  const buf = await fetchBuf(`${HERE}p_${id}.b.js`, (g, t) => { if (t) hintLoad(g / t); });
  hintLoad(1);
  const P = { ...j, m: {} };
  for (const k in j.parts) P.m[k] = eng.mesh(j.parts[k], buf);
  protCache[id] = P; return P;
}
let hintT = 0;
function hintLoad(f) {
  const h = $('#hint'); h.style.display = f >= 1 ? '' : 'block';
  if (f < 1) { h.textContent = `טוען מבנה… ${(f * 100) | 0}%`; clearTimeout(hintT); }
  else { h.textContent = 'גרירה לסיבוב · גלגלת לזום'; }
}

/* ------------------------------------------------------------------ geometry helpers */
function sphereInst(out, p, r, c, a = 1) { out.push(p[0], p[1], p[2], p[0], p[1], p[2], c[0], c[1], c[2], a, r); }
function cylInst(out, p, q, r, c, a = 1) { out.push(p[0], p[1], p[2], q[0], q[1], q[2], c[0], c[1], c[2], a, r); }
function molInst(mol, scale, col, dim, star, off) {
  const O = off || [0, 0, 0];
  const sp = [], cy = [];
  const A = mol.a;
  const CC = star ? [0.97, 0.95, 0.88] : null;
  for (const at of A) {
    const c = col || (star && at[0].toUpperCase() === 'C' ? CC : ATOM[at[0].toUpperCase()]) || [0.8, 0.4, 0.8];
    sphereInst(sp, [at[1] + O[0], at[2] + O[1], at[3] + O[2]], 0.042 * scale, dim ? c.map(x => x * 0.55) : c);
  }
  for (const b of mol.b) {
    const p0 = A[b[0]], q0 = A[b[1]];
    const p = [p0[0], p0[1] + O[0], p0[2] + O[1], p0[3] + O[2]], q = [q0[0], q0[1] + O[0], q0[2] + O[1], q0[3] + O[2]];
    const m = [(p[1] + q[1]) / 2, (p[2] + q[2]) / 2, (p[3] + q[3]) / 2];
    const cc = e => col || (star && e.toUpperCase() === 'C' ? CC : ATOM[e.toUpperCase()]) || [0.8, 0.4, 0.8];
    const c1 = cc(p[0]), c2 = cc(q[0]);
    cylInst(cy, [p[1], p[2], p[3]], m, 0.021 * scale, dim ? c1.map(x => x * 0.55) : c1);
    cylInst(cy, m, [q[1], q[2], q[3]], 0.021 * scale, dim ? c2.map(x => x * 0.55) : c2);
  }
  return { sp, cy };
}
function dash(out, p, q, r, c) {
  const d = V3.sub(q, p), L = V3.len(d), n = Math.max(2, Math.round(L / 0.055));
  for (let i = 0; i < n; i += 2) {
    const a = V3.add(p, V3.mul(d, i / n)), b = V3.add(p, V3.mul(d, Math.min(1, (i + 1) / n)));
    cylInst(out, a, b, r, c);
  }
}
function rotY(a) { const m = mat4(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
function axisRot(ax, ang, t) {
  const [x, y, z] = ax, c = Math.cos(ang), s = Math.sin(ang), k = 1 - c, m = mat4();
  m[0] = c + x * x * k; m[1] = y * x * k + z * s; m[2] = z * x * k - y * s;
  m[4] = x * y * k - z * s; m[5] = c + y * y * k; m[6] = z * y * k + x * s;
  m[8] = x * z * k + y * s; m[9] = y * z * k - x * s; m[10] = c + z * z * k;
  if (t) { m[12] = t[0]; m[13] = t[1]; m[14] = t[2]; }
  return m;
}

/* ------------------------------------------------------------------ labels */
function clearLabels() { S.labels.length = 0; $('#labels').textContent = ''; }
function addLabel(pos, html, cls) {
  const e = el('div', 'lbl ' + (cls || ''), html); $('#labels').appendChild(e);
  const o = { e, p: pos }; S.labels.push(o); return o;
}
function placeLabels(VP, w, h) {
  const dpr = w / Math.max(1, $('#gl').clientWidth), W = w / dpr, H = h / dpr;
  const vis = [];
  for (const L of S.labels) {
    const q = project(L.p, VP, W, H);
    if (!q || q[0] < 4 || q[0] > W - 4 || q[1] < 60 || q[1] > H - 10) { L.e.style.opacity = 0; continue; }
    L.y = q[1]; L.x = q[0]; L.z = q[2]; vis.push(L);
  }
  vis.sort((a, b) => a.z - b.z);
  const hh = 15;
  for (let i = 0; i < vis.length; i++) {
    const L = vis[i]; let y = L.y, drop = false;
    for (let k = 0; k < i; k++) {
      const O = vis[k];
      if (Math.abs(O.x - L.x) < 108 && Math.abs(O.ly - y) < hh * 2) {
        y = O.ly + hh * 2 * Math.sign(y - O.ly || 1);
        if (Math.abs(y - L.y) > 92) { drop = true; break; }
      }
    }
    L.ly = y;
    L.e.style.opacity = drop ? 0 : 1;
    L.e.style.left = L.x + 'px'; L.e.style.top = y + 'px';
    L.e.style.transform = 'translate(-50%,-50%)';
  }
}

/* ------------------------------------------------------------------ body scene */
const EYEPAL = [0.925,0.910,0.885, 0.290,0.188,0.133, 0.055,0.047,0.045];
const BODYORDER = ['bones', 'muscles', 'veins', 'arteries', 'brain', 'liver', 'stomach', 'smallint', 'largeint', 'kidneys', 'adrenal', 'spleen', 'pancreas', 'bladder', 'esoph', 'larynx', 'diaphragm', 'saliv', 'tongue', 'bronchi', 'lungL', 'lungR', 'heart', 'heartA', 'heartV', 'hair', 'shorts', 'skin', 'eyes', 'face'];
function targetKeys() { const s = new Set(); for (const o of S.drug.organs) s.add(o.k); if (s.has('lungL')) s.add('lungR'); return s; }

function drawBody(VP, eye, fade) {
  const tk = targetKeys(), accv = hex2(acc), t = (performance.now() - S.t0) / 1000;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
  eng.beginMesh(VP, eye);
  const focus = S.focus;
  for (const k of BODYORDER) {
    const m = S.body[k]; if (!m) continue;
    let isT = tk.has(k); if (S.skel && (k === 'bones' || k === 'muscles')) isT = isT; if (S.vess && (k === 'arteries' || k === 'veins')) isT = true;
    const isF = focus === k || (focus === 'lungL' && k === 'lungR');
    let alpha = 1, dim = 0, hi = 0;
    if (k === 'face' || k === 'hair' || k === 'eyes') {
      alpha = focus ? 0.5 : 1;
    } else if (k === 'skin' || k === 'shorts') {
      alpha = focus ? 0.05 : 0.115;
    } else if (k === 'muscles' || k === 'bones') {
      alpha = isT ? 0.55 : (S.skel ? 0.42 : 0.1); dim = isT ? 0 : 0.45;
    } else if (!isT) { alpha = 0.34; dim = 0.5; }
    if (focus && !isF) { alpha *= k === 'skin' ? 1 : 0.3; dim = Math.max(dim, 0.55); }
    if (isT) hi = (isF ? 0.42 : 0.26) * (0.4 + 0.6 * pulse);
    if (alpha < 0.02) continue;
    const gl = eng.gl;
    if (k === 'face') { gl.enable(gl.BLEND); gl.depthMask(true); }
    else if (alpha < 0.99) { gl.enable(gl.BLEND); gl.depthMask(false); }
    else { gl.disable(gl.BLEND); gl.depthMask(true); }
    const sw = (S.swell && S.swell[k]) ? S.swell[k] * S.giveAmt : 0;
    const beat = (k === 'heart' || k === 'heartA' || k === 'heartV') ? 1 + 0.035 * Math.max(0, Math.sin(t * Math.PI * 2 * S.vit.hr / 60)) ** 2 : 1;
    const br = k === 'lungL' || k === 'lungR' ? 1 + 0.03 * Math.sin(t * 1.1) * S.vit.bronch : 1;
    eng.drawMesh(m, {
      color: ORGANCOL[k] || [0.7, 0.7, 0.7], alpha, dim, hi, tint: accv, fade,
      gloss: (k === 'skin' || k === 'face') ? 0.16 : 0.3, scale: beat * br, swell: sw,
      pal: k === 'eyes' ? EYEPAL : null, palMode: 1,
      fadeY: k === 'face' ? [13.80, 14.46, focus ? 0.05 : 0.115] : null
    });
  }
  const gl = eng.gl; gl.disable(gl.BLEND); gl.depthMask(true);
}

function bodyPins() {
  clearLabels();
  if (S.stage === 4) {
    for (const o of S.drug.organs) {
      const m = S.body[o.k]; if (!m) continue;
      const L = addLabel(m.c, `<i style="color:${rfam(o.r)[1]}">${esc(o.r)}</i> ${esc(ORGANHE[o.k] || o.k)}`, 'r pin');
      L.e.onclick = () => focusOrgan(o.k);
    }
    return;
  }
  for (const o of S.drug.organs) {
    const m = S.body[o.k]; if (!m) continue;
    const dd = o.d ? `<u>${o.d > 0 ? 'מתרחב' : 'מתכווץ'}</u>` : '';
    const L = addLabel(m.c, `<i style="color:${rfam(o.r)[1]}">${esc(o.r)}</i> ${esc(ORGANHE[o.k] || o.k)}${dd}`, 'r pin');
    L.e.onclick = () => focusOrgan(o.k);
  }
}
function focusOrgan(k) {
  const m = S.body[k]; if (!m) return;
  S.focus = k; S.stage = Math.max(S.stage, 1);
  camBody.goto(m.c, Math.max(1.5, m.r * (innerWidth > 900 ? 3.4 : 4.6)), camBody.gyaw, 0.08);
  renderPanel();
}

/* ------------------------------------------------------------------ molecular scene */
function molBounds(P) {
  const m = P.m.surface || P.m.ribbon || Object.values(P.m)[0];
  return m;
}
function drawMol(VP, eye, fade) {
  const P = S.prot; if (!P) return;
  const gl = eng.gl, t = (performance.now() - S.t0) / 1000;
  const _sp = simPhase();
  const pocketMode = S.stage === 3 || (_sp && _sp.i >= 1 && _sp.i <= 2);
  eng.beginMesh(VP, eye);
  const dnaMode = S.sub === 'dna' && P.m.dna;
  if (dnaMode) {
    gl.disable(gl.BLEND);
    eng.drawMesh(P.m.dna, { pal: CHPAL.flat(), color: [0.6, 0.7, 0.8], fade, gloss: 0.4 });
    eng.drawMesh(P.m.dbd, { pal: SSPAL, color: [0.8, 0.5, 0.5], fade, gloss: 0.3 });
    gl.enable(gl.BLEND); gl.depthMask(false);
    eng.drawMesh(P.m.dbdsurf, { color: [0.45, 0.62, 0.80], alpha: 0.22, fade, gloss: 0.6 });
    gl.disable(gl.BLEND); gl.depthMask(true);
    return;
  }
  // microtubule lattice for taxol
  if (P.mt && S.stage === 2 && P.m.dimer) {
    const ax = V3.norm(P.mt.ax), mon = P.mt.mon;
    gl.disable(gl.BLEND);
    for (let pf = -6; pf <= 6; pf++) {
      if (!pf) continue;
      for (let j = -1; j <= 2; j++) {
        const M = axisRot(ax, pf * 2 * Math.PI / 13, V3.mul(ax, (j - 0.5) * mon + pf * mon * 0.09));
        eng.drawMesh(P.m.dimer, { pal: CHPAL.flat(), color: [0.5, 0.6, 0.7], fade: fade * 0.62, M, dim: 0.42, gloss: 0.2 });
      }
    }
  }
  if (S.showSurface && P.m.surface && !pocketMode) {
    const tr = S.showRibbon;
    if (tr) { gl.enable(gl.BLEND); gl.depthMask(false); }
    eng.drawMesh(P.m.surface, {
      pal: CHPAL.flat(), color: [0.6, 0.66, 0.76], alpha: tr ? (pocketMode ? 0.3 : 0.26) : 1,
      fade, gloss: tr ? 0.75 : 0.35
    });
    if (tr) { gl.disable(gl.BLEND); gl.depthMask(true); }
  }
  if ((S.showRibbon || pocketMode) && P.m.ribbon) {
    if (pocketMode) { gl.enable(gl.BLEND); gl.depthMask(false); }
    eng.drawMesh(P.m.ribbon, { pal: SSPAL, color: [0.8, 0.5, 0.5], fade, gloss: 0.35, morph: S.morph, alpha: pocketMode ? 0.26 : 1, dim: pocketMode ? 0.55 : 0 });
    if (pocketMode) { gl.disable(gl.BLEND); gl.depthMask(true); }
  }
  const gOn = (simPhase() ? simPhase().i >= 3 : S.story >= 3);
  if (P.m.gribbon && gOn) eng.drawMesh(P.m.gribbon, { pal: SSPAL, color: [0.6, 0.7, 0.8], fade, gloss: 0.3 });
  if (P.m.gprot && gOn && S.showSurface) {
    gl.enable(gl.BLEND); gl.depthMask(false);
    eng.drawMesh(P.m.gprot, { pal: CHPAL.flat(), color: [0.5, 0.7, 0.6], alpha: 0.24, fade, gloss: 0.7 });
    gl.disable(gl.BLEND); gl.depthMask(true);
  }
  // membrane slab
  if (P.mem && S.stage === 2) {
    const sp = [], cy = [];
    const bb = molBounds(P), rr = Math.max(Math.abs(bb.min[0]), Math.abs(bb.max[0]), Math.abs(bb.min[2]), Math.abs(bb.max[2])) * 1.35;
    cylInst(cy, [0, P.mem[1], 0], [0, P.mem[0], 0], rr, [0.96, 0.80, 0.42], 0.055);
    gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    eng.drawInstances(eng.cylHi, cy, VP, eye, fade, 1);
    gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
  }
  // molecules
  const sp = [], cy = [];
  const ph = simPhase();
  let lo = null;
  if (ph) {
    const k = Math.max(0, 1 - ph.e / 2.2);
    const dir = P.mem ? [0, 1, 0] : [0.55, 0.45, 0.7];
    lo = [dir[0] * 6 * k * k, dir[1] * 6 * k * k, dir[2] * 6 * k * k];
  }
  const scale = pocketMode ? 1.05 : 1;
  const push = (mol, col, dim, star) => { const q = molInst(mol, scale * (star ? 1.18 : 1), col, dim, star, star ? lo : null); sp.push(...q.sp); cy.push(...q.cy); };
  if (P.lig) push(P.lig, null, false, true);
  if (P.ligs) for (let i = 1; i < P.ligs.length; i++) push(P.ligs[i], null, true);
  if (P.nic) push(P.nic, [0.45, 0.85, 0.62], true);
  if (P.aa) push(P.aa, [0.55, 0.78, 0.55], true);
  if (P.ndp) push(P.ndp, [0.50, 0.62, 0.80], true);
  if (P.heme) push(P.heme, [0.80, 0.35, 0.30], true);
  if (P.nuc && (pocketMode || !S.showSurface)) for (const r of P.nuc) push(r, r.c === 'A' ? [0.52, 0.66, 0.80] : [0.56, 0.78, 0.62], true);
  if (pocketMode && P.pocket) for (const r of P.pocket) push(r, [0.46, 0.51, 0.59], false);
  if (pocketMode && P.con) {
    const accv = hex2(acc);
    for (const c of P.con) dash(cy, c.p, c.q, 0.013, [0.98, 0.84, 0.35]);
  }
  gl.disable(gl.BLEND);
  eng.drawInstances(eng.sph, sp, VP, eye, fade);
  eng.drawInstances(eng.cyl, cy, VP, eye, fade);
}
function molLabels() {
  clearLabels();
  const P = S.prot; if (!P) return;
  const _s = simPhase();
  if (S.stage === 3 || (_s && _s.i >= 1 && _s.i <= 2)) {
    const seen = new Set();
    for (const c of P.con) {
      if (seen.has(c.r)) continue; seen.add(c.r);
      addLabel(c.p, `${esc(c.r)} <i>${c.d}Å</i>`, 'res r');
    }
    for (const r of (P.pocket || []).slice(0, 7)) {
      if (seen.has(r.l)) continue; seen.add(r.l);
      const a = r.a[Math.min(4, r.a.length - 1)];
      addLabel([a[1], a[2], a[3]], esc(r.l), 'res');
    }
  } else if (S.stage === 2 && P.mem) {
    const m = molBounds(P), x = m.max[0] * 1.15;
    addLabel([x, P.mem[0], 0], 'צד חוץ-תאי', '');
    addLabel([x, P.mem[1], 0], 'צד תוך-תאי', '');
    addLabel([x, (P.mem[0] + P.mem[1]) / 2], 'ממברנה', '');
  }
}

const SIMTXT = {
  gpcr: ['התרופה מגיעה מהנוזל שמחוץ לתא ונכנסת בין הסלילים', 'הקישור: החנקן הטעון נתפס על ידי חומצת האספרט', 'סליל 6 נע החוצה — הרצפטור פתוח מבפנים', 'חלבון G נקשר ומעביר את האות הלאה'],
  channel: ['המולקולה מגיעה אל האתר שבממשק בין תת-היחידות', 'היא נתפסת בכלוב הארומטי', 'התעלה לא נפתחת — אין כניסת נתרן', 'אין פוטנציאל פעולה בשריר'],
  enzyme: ['התרופה נכנסת אל האתר הפעיל', 'היא נקשרת לחומצות האמינו הקטליטיות', 'הסובסטרט הטבעי כבר לא יכול להיכנס', 'האנזים מושבת'],
  nuclear: ['הסטרואיד חוצה את הממברנה בדיפוזיה', 'הוא נקשר בכיס ההידרופובי של הרצפטור', 'סליל 12 נסגר כמו מכסה', 'הרצפטור נודד לגרעין ונקשר ל-DNA'],
  dna: ['התרופה מגיעה אל הסליל הכפול', 'היא נכנסת בין זוגות הבסיסים', 'הקישור מקבע את המבנה', 'השכפול נעצר'],
  tubulin: ['הטקסאן מגיע אל פנים הצינור', 'הוא נקשר לאתר על בטא-טובולין', 'הקשר בין הפרוטופילמנטים מתייצב', 'המיקרוטובול כבר לא מתפרק']
};
function runSim() {
  if (!S.prot) return;
  S.sim = { t0: performance.now(), on: true, i: -1 };
  S.stage = 2; S.mode = 'mol'; camForStage(); molLabels(); renderPanel();
}
function simCam(i) {
  const P = S.prot; if (!P) return;
  const m = molBounds(P), L = P.lig.a, c = [0, 0, 0];
  for (const a2 of L) { c[0] += a2[1] / L.length; c[1] += a2[2] / L.length; c[2] += a2[3] / L.length; }
  const wide = innerWidth > 900 ? 1 : 1.5;
  if (i === 0) camMol.goto(m.c, m.r * 2.85 * wide, camMol.gyaw, 0.05);
  else if (i === 1) camMol.goto(c, 2.6 * wide, camMol.gyaw + 0.35, 0.06);
  else if (i === 2) camMol.goto(c, 4.2 * wide, camMol.gyaw + 0.3, 0.02);
  else {
    const g = P.m.gribbon || P.m.gprot;
    const t = g ? [(m.c[0] + g.c[0]) / 2, (m.c[1] + g.c[1]) / 2, (m.c[2] + g.c[2]) / 2] : m.c;
    camMol.goto(t, (g ? m.r * 4.1 : m.r * 2.9) * wide, camMol.gyaw - 0.4, 0.05);
  }
}
function simPhase() {
  if (!S.sim || !S.sim.on) return null;
  const e = (performance.now() - S.sim.t0) / 1000;
  if (e > 11) { S.sim.on = false; return null; }
  return { e, i: e < 2.4 ? 0 : e < 4.6 ? 1 : e < 7.4 ? 2 : 3 };
}

/* ------------------------------------------------------------------ camera presets */
function camForStage() {
  const P = S.prot;
  if (S.stage <= 1 || S.stage === 4) {
    S.mode = 'body';
    if (S.stage === 0 || S.stage === 4) { S.focus = null; camBody.goto([0, 8.5, 0], innerWidth > 900 ? 26 : 37, 0, 0.03); }
    else if (!S.focus) { const k = S.drug.organs[0].k; focusOrgan(k); return; }
  } else if (S.stage === 2 || S.stage === 3) {
    S.mode = 'mol';
    if (!P) return;
    if (S.stage === 2) {
      const m = molBounds(P);
      camMol.goto(S.sub === 'dna' && P.m.dna ? P.m.dna.c : m.c, (S.sub === 'dna' && P.m.dna ? P.m.dna.r : m.r) * (P.mt ? 3.0 : 2.85) * (innerWidth > 900 ? 1 : 1.7), camMol.gyaw, 0.06);
    } else {
      const L = P.lig.a, c = [0, 0, 0];
      for (const a of L) { c[0] += a[1] / L.length; c[1] += a[2] / L.length; c[2] += a[3] / L.length; }
      camMol.goto(c, innerWidth > 900 ? 3.3 : 4.6, camMol.gyaw, 0.08);
    }
  } else { S.mode = 'body'; S.focus = null; camBody.goto([0, 8.5, 0], innerWidth > 900 ? 26 : 37, 0, 0.03); }
}

/* ------------------------------------------------------------------ vitals + physiology canvas */
const VROWS = [
  ['hr', 'דופק', 'לדקה', 40, 180], ['sbp', 'לחץ סיסטולי', 'ממ״כ', 60, 200],
  ['dbp', 'לחץ דיאסטולי', 'ממ״כ', 40, 130], ['pupil', 'אישון', 'מ״מ', 1, 9],
  ['bronch', 'קוטר סמפונות', '', 0.3, 2], ['secr', 'הפרשות', '', 0, 2.5],
  ['gut', 'פריסטלטיקה', '', 0, 2.2], ['force', 'כוח שריר', '', 0, 2]
];
function buildVitals() {
  const d = S.drug, box = $('#vit');
  if (d.sys === 'onc' || S.stage === 2 || S.stage === 3) { box.hidden = true; if (d.sys === 'onc') return; }
  else box.hidden = false;
  const rows = $('#vrows'); rows.textContent = '';
  const narrow = innerWidth <= 900;
  let want = VROWS.filter(([k]) => k === 'hr' || k === 'sbp' || k === 'dbp' || (d.vitals && Math.abs((d.vitals[k] ?? BASE[k]) - BASE[k]) > 0.05));
  if (narrow) want = want.filter(([k]) => k !== 'dbp').slice(0, 4);
  S.rows = want;
  for (const [k, he, u, lo, hi] of want) {
    const r = el('div', 'vt', `<em>${he}</em><b data-k="${k}">—</b><div class="bar"><i data-b="${k}"></i></div>`);
    rows.appendChild(r);
  }
}
function tickVitals(dt) {
  S.giveAmt = lerp(S.giveAmt || 0, S.give ? 1 : 0, Math.min(1, dt * 1.6));
  const d = S.drug; if (d.sys === 'onc') return;
  const tgt = S.give ? { ...BASE, ...(d.vitals || {}) } : BASE;
  for (const k in BASE) S.vit[k] = lerp(S.vit[k], tgt[k], Math.min(1, dt * 1.6));
  for (const [k, he, u, lo, hi] of (S.rows || [])) {
    const b = $(`#vrows b[data-k="${k}"]`), bar = $(`#vrows i[data-b="${k}"]`);
    if (!b) continue;
    const v = S.vit[k];
    b.textContent = (k === 'hr' || k === 'sbp' || k === 'dbp') ? Math.round(v) : (k === 'pupil' ? v.toFixed(1) : Math.round(v * 100) + '%');
    const dd = v - BASE[k];
    b.className = Math.abs(dd) < BASE[k] * 0.04 ? '' : (dd > 0 ? 'up' : 'dn');
    if (bar) bar.style.width = Math.max(2, Math.min(100, (v - lo) / (hi - lo) * 100)) + '%';
  }
  $('#vstate').textContent = S.give ? 'אחרי מתן' : 'בסיס';
}
const pc = $('#phys'), px = pc.getContext('2d');
function drawPhys(t) {
  const W = pc.width, H = pc.height; px.clearRect(0, 0, W, H);
  px.fillStyle = '#f8eff6'; px.fillRect(0, 0, W, H);
  if (S.drug.sys === 'onc') return drawCycle(t);
  // ECG
  const hr = S.vit.hr, per = 60 / hr;
  S.trace.push(ecg(((t % per) / per)) * (0.6 + 0.4 * S.vit.force));
  if (S.trace.length > 260) S.trace.shift();
  px.strokeStyle = acc; px.lineWidth = 2.4; px.beginPath();
  for (let i = 0; i < S.trace.length; i++) {
    const x = W - 6 - (S.trace.length - 1 - i) * ((W - 150) / 260), y = 56 - S.trace[i] * 40;
    i ? px.lineTo(x, y) : px.moveTo(x, y);
  }
  px.stroke();
  px.fillStyle = '#6a5870'; px.font = '600 15px Heebo,sans-serif'; px.textAlign = 'right';
  px.fillText('אק״ג', W - 8, 24);
  // pupil
  const cy = 150, r = 34;
  px.fillStyle = '#fff'; px.beginPath(); px.arc(60, cy, r, 0, 7); px.fill();
  px.fillStyle = '#4fb6d6'; px.beginPath(); px.arc(60, cy, r * 0.82, 0, 7); px.fill();
  px.fillStyle = '#23112b'; px.beginPath(); px.arc(60, cy, Math.max(3, r * 0.82 * S.vit.pupil / 9), 0, 7); px.fill();
  px.fillStyle = '#6a5870'; px.font = '500 13px Heebo,sans-serif'; px.textAlign = 'center';
  px.fillText('אישון', 60, 203);
  // bronchus
  const bx = 175, br = 32 * Math.min(1.25, S.vit.bronch);
  px.strokeStyle = '#6e5a4a'; px.lineWidth = 9; px.beginPath(); px.arc(bx, cy, 32, 0, 7); px.stroke();
  px.fillStyle = '#fff'; px.beginPath(); px.arc(bx, cy, Math.max(4, br * 0.62), 0, 7); px.fill();
  px.fillStyle = '#6a5870'; px.fillText('סמפון', bx, 203);
  // gut / secretions bars
  let x0 = 250;
  for (const [k, lab] of [['secr', 'הפרשות'], ['gut', 'מעי'], ['force', 'כוח']]) {
    const v = Math.min(1, S.vit[k] / 2.2);
    px.fillStyle = '#e8dcec'; px.fillRect(x0, 110, 22, 76);
    px.fillStyle = acc; px.fillRect(x0, 186 - v * 76, 22, v * 76);
    px.fillStyle = '#6a5870'; px.fillText(lab, x0 + 11, 203); x0 += 46;
  }
}
function ecg(p) {
  if (p < 0.08) return 0.12 * Math.sin(p / 0.08 * Math.PI);
  if (p < 0.17) return 0;
  if (p < 0.19) return -0.18;
  if (p < 0.23) return 1;
  if (p < 0.26) return -0.3;
  if (p < 0.38) return 0;
  if (p < 0.55) return 0.3 * Math.sin((p - 0.38) / 0.17 * Math.PI);
  return 0;
}
function drawCycle(t) {
  const W = pc.width, H = pc.height, cx = W / 2, cy = H / 2 + 4, R = 72;
  const ph = [['G1', 0.30, '#4a6fa5'], ['S', 0.26, '#49c0b4'], ['G2', 0.22, '#c99bf0'], ['M', 0.22, '#f0c04a']];
  const blocked = (S.drug.cycle || '').includes('S') ? 'S' : (S.drug.cycle || '').includes('M') ? 'M' : null;
  let a0 = -Math.PI / 2;
  px.textAlign = 'center'; px.font = '700 15px Heebo,sans-serif';
  for (const [n, f, c] of ph) {
    const a1 = a0 + f * Math.PI * 2;
    px.strokeStyle = (!blocked || n === blocked) ? c : '#e0d3e6';
    px.lineWidth = (n === blocked) ? 26 + 3 * Math.sin(t * 4) : 18;
    px.beginPath(); px.arc(cx, cy, R, a0 + 0.04, a1 - 0.04); px.stroke();
    const am = (a0 + a1) / 2;
    px.fillStyle = (!blocked || n === blocked) ? '#23112b' : '#a898ae';
    px.fillText(n, cx + Math.cos(am) * (R + 26), cy + Math.sin(am) * (R + 26) + 5);
    a0 = a1;
  }
  px.fillStyle = '#6a5870'; px.font = '500 14px Heebo,sans-serif';
  px.fillText(S.drug.cycle || '', cx, cy + 5);
}

/* ------------------------------------------------------------------ panel */
function renderPanel() {
  const d = S.drug, p = $('#panel');
  p.scrollTop = 0; p.textContent = '';
  p.style.setProperty('--c', acc);
  p.appendChild(el('div', '', `<h1>${esc(d.he)}<em>${esc(d.en)} · ${esc(d.sub)}</em></h1>
    <span class="cls">${esc(d.cls)}</span>`));
  const st = el('div', '', '<div id="steps"></div>');
  p.appendChild(st);
  const sw = st.firstChild;
  STAGES.forEach((s, i) => {
    const b = el('button', 'step', esc(s)); b.setAttribute('aria-selected', i === S.stage);
    b.onclick = () => setStage(i); sw.appendChild(b);
  });
  if (S.stage === 0) {
    p.appendChild(el('div', 'key', esc(d.key)));
    p.appendChild(el('h2', '', 'הקולטנים שאליהם היא נקשרת'));
    const fams = [...new Set(d.organs.map(o => o.r))].map(r => `<span class="fam" style="--f:${rfam(r)[1]}">${esc(r)}</span>`).join('');
    p.appendChild(el('div', 'fams', fams));
    p.appendChild(el('h2', '', 'איפה היא פוגעת'));
    for (const o of d.organs) {
      const r = el('div', 'row', `<span class="rec" style="background:${rfam(o.r)[1]}">${esc(o.r)}</span><div><b>${esc(ORGANHE[o.k] || o.k)}</b>${o.d ? `<span class="dil ${o.d > 0 ? 'up' : 'dn'}">${o.d > 0 ? '↔ מתרחב' : '>< מתכווץ'}</span>` : ''}<p>${esc(o.e)}</p></div>`);
      r.style.cursor = 'pointer'; r.onclick = () => focusOrgan(o.k);
      p.appendChild(r);
    }
    p.appendChild(el('div', 'pdbtag', `מטרה מולקולרית: ${esc(d.target.he)} · <u>${esc(d.target.pdb)}</u>`));
    const g = el('button', 'go', 'צלול אל המבנה האמיתי →'); g.onclick = () => setStage(2); p.appendChild(g);
  }
  else if (S.stage === 1) {
    const o = d.organs.find(x => x.k === S.focus) || d.organs[0];
    p.appendChild(el('div', 'key', `<b>${esc(ORGANHE[o.k] || o.k)}</b> · קולטן ${esc(o.r)}<br>${esc(o.e)}`));
    p.appendChild(el('h2', '', 'מה מרגישים'));
    for (const s of d.signs) p.appendChild(el('div', 'row', `<div><b>${esc(s.t)}</b><p>${esc(s.d)}</p></div>`));
    if (d.extra) {
      p.appendChild(el('h2', '', esc(d.extra.label)));
      for (const [a, b] of d.extra.items) p.appendChild(el('div', 'row', `<b>${esc(a)}</b><p>${esc(b)}</p>`));
    }
    p.appendChild(el('h2', '', 'איברים נוספים'));
    for (const q of d.organs) {
      const r = el('div', 'row', `<span class="rec" style="background:${rfam(q.r)[1]}">${esc(q.r)}</span><div><b>${esc(ORGANHE[q.k] || q.k)}</b><p>${esc(q.e)}</p></div>`);
      r.style.cursor = 'pointer'; r.onclick = () => focusOrgan(q.k); p.appendChild(r);
    }
  }
  else if (S.stage === 2 || S.stage === 3) {
    p.appendChild(el('div', 'pdbtag', `${esc(d.target.he)} · ${esc(d.target.en)} · <u>PDB ${esc(d.target.pdb)}</u>`));
    p.appendChild(el('h2', '', S.stage === 2 ? 'המנגנון, שלב אחר שלב' : 'מה מחזיק את התרופה בכיס'));
    if (S.stage === 3) {
      const P = S.prot;
      const seen = new Map();
      for (const c of (P && P.con) || []) if (!seen.has(c.r)) seen.set(c.r, c);
      for (const c of seen.values()) p.appendChild(el('div', 'row', `<span class="rec">${c.d}Å</span><div><b>${esc(c.r)}</b><p>קשר מימני לתרופה</p></div>`));
      if (P && P.pocket) {
        p.appendChild(el('h2', '', 'שאר דופן הכיס'));
        p.appendChild(el('div', 'row', `<p>${P.pocket.map(r => esc(r.l)).join(' · ')}</p>`));
      }
      const sim = el('button', 'go', '▶ הפעל הדמיית קישור'); sim.onclick = runSim; p.appendChild(sim);
      const g = el('button', 'go ghost', 'חזרה למבנה המלא'); g.onclick = () => setStage(2); p.appendChild(g);
    } else {
      const box = el('div', 'story'); p.appendChild(box);
      d.story.forEach((s, i) => {
        const r = el('div', 'row', `<div><b>${esc(s.t)}</b><p>${esc(s.d)}</p></div>`);
        r.style.cursor = 'pointer'; r.style.opacity = i <= S.story ? 1 : 0.45;
        r.onclick = () => { S.story = i; onStory(); renderPanel(); };
        box.appendChild(r);
      });
      const sim = el('button', 'go', '▶ הפעל הדמיית קישור'); sim.onclick = runSim; p.appendChild(sim);
      const g = el('button', 'go ghost', 'התקרב אל כיס הקישור →'); g.onclick = () => setStage(3); p.appendChild(g);
      if (S.prot && S.prot.m.dna) {
        const g2 = el('button', 'go ghost', S.sub === 'dna' ? '← חזרה לרצפטור' : 'הצג את הקשירה ל-DNA');
        g2.onclick = () => { S.sub = S.sub === 'dna' ? null : 'dna'; camForStage(); molLabels(); renderPanel(); };
        p.appendChild(g2);
      }
    }
  }
  else if (S.stage === 4) {
    p.appendChild(el('h2', '', 'תסמינים — מה רואים על המטופל'));
    for (const s of d.signs) p.appendChild(el('div', 'row', `<div><b>${esc(s.t)}</b><p>${esc(s.d)}</p></div>`));
    p.appendChild(el('h2', '', 'תופעות לוואי'));
    for (const a of d.adverse) p.appendChild(el('div', 'row', `<div><b class="${a.s === 2 ? 'sev2' : ''}">${esc(a.t)}</b><p>${esc(a.d)}</p></div>`));
    const g = el('button', 'go', 'לשאלות מהשחזורים →'); g.onclick = () => setStage(5); p.appendChild(g);
  }
  else if (S.stage === 5) {
    const q = el('div', '', '<div id="quiz"></div>'); p.appendChild(q);
    const box = q.firstChild;
    d.exam.forEach((x, i) => {
      box.appendChild(el('div', 'q', esc(x.q)));
      box.appendChild(el('div', 'src', esc(x.src)));
      const opts = x.five ? x.a.concat([x.five]) : x.a;
      const wrap = el('div');
      opts.forEach((o, j) => {
        const b = el('button', 'opt', `${j + 1}) ${esc(o)}`);
        b.onclick = () => {
          if (wrap.dataset.done) return; wrap.dataset.done = 1;
          [...wrap.children].forEach((c, k) => { if (k === x.c) c.classList.add('ok'); else if (k === j) c.classList.add('no'); });
          wrap.appendChild(el('div', 'why', esc(x.why)));
        };
        wrap.appendChild(b);
      });
      box.appendChild(wrap);
    });
  }
  p.appendChild(el('div', 'cred', 'מודל אנטומי: BodyParts3D © Database Center for Life Science, רישיון CC Attribution 4.0 · ריאות: HuBMAP/NIH Visible Human · מבני חלבון: RCSB Protein Data Bank'));
  // toggles
  const tg = $('#tog'); tg.textContent = '';
  if (S.stage === 2 || S.stage === 3) {
    for (const [k, lab] of [['showSurface', 'פני השטח'], ['showRibbon', 'סליל']]) {
      const b = el('button', 'tg', lab); b.setAttribute('aria-pressed', S[k]);
      b.style.setProperty('--c', acc);
      b.onclick = () => { S[k] = !S[k]; b.setAttribute('aria-pressed', S[k]); }; tg.appendChild(b);
    }
  } else if (S.stage <= 1 || S.stage === 4) {
    for (const [k, lab] of [['skel', 'שלד ושרירים'], ['vess', 'כלי דם']]) {
      const b = el('button', 'tg', lab); b.setAttribute('aria-pressed', !!S[k]);
      b.style.setProperty('--c', acc);
      b.onclick = () => { S[k] = !S[k]; b.setAttribute('aria-pressed', !!S[k]); }; tg.appendChild(b);
    }
  }
}
function onStory() {
  const P = S.prot; if (!P) return;
  if (P.parts.ribbon && P.parts.ribbon.morph) S.morphT = S.story >= 2 ? 1 : 0;
}

/* ------------------------------------------------------------------ stage control */
async function setStage(i) {
  if (S.busy) return;
  S.stage = i;
  if ((i === 2 || i === 3) && (!S.prot || S.prot.id !== S.drug.id)) {
    S.busy = true;
    try { S.prot = await loadProt(S.drug.id); S.prot.id = S.drug.id; }
    finally { S.busy = false; }
    camMol.gyaw = 0.2; camMol.gpitch = 0.05; camMol.snap();
    const m = molBounds(S.prot); camMol.t = m.c.slice(); camMol.d = m.r * 7; S.sub = null;
  }
  camForStage(); buildVitals();
  if (S.mode === 'mol') molLabels(); else bodyPins();
  renderPanel();
  if (i === 1 || i === 4) { S.give = i === 4 ? 1 : S.give; }
  root.classList.remove('min');
}
async function selectDrug(d) {
  S.drug = d; acc = SYS[d.sys].c; S.stage = 0; S.story = 0; S.focus = null; S.prot = null; S.sub = null;
  S.give = 0; S.vit = { ...BASE }; S.trace = [];
  root.style.setProperty('--acc', acc);
  for (const c of $('#chips').children) { const on = c.dataset.id === d.id; c.setAttribute('aria-selected', on); if (on) c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
  $('#vit').style.setProperty('--c', acc); $('#tog').style.setProperty('--c', acc);
  S.swell = {};
  for (const o of d.organs) if (o.d) S.swell[o.k] = o.d * (o.k === 'arteries' || o.k === 'veins' ? 0.055 : 0.09);
  if (S.swell.lungL) S.swell.lungR = S.swell.lungL;
  buildVitals(); camForStage(); bodyPins(); renderPanel();
  loadProt(d.id).catch(() => { });
}

/* ------------------------------------------------------------------ main loop */
let last = performance.now(), running = false;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = (now - S.t0) / 1000;
  const asp = eng.resize();
  const wide = innerWidth > 900;
  const mz = wide ? 1 : 1.5;
  camBody.pan = camMol.pan = wide ? 0.175 : 0;
  camBody.panY = wide ? 0 : -0.1; camMol.panY = wide ? 0 : -0.24;
  camBody.mob = camMol.mob = !wide;
  const wantFade = S.mode === 'body' ? 0 : 1;
  S.fade += (wantFade - S.fade) * Math.min(1, dt * 9);
  const _ph = simPhase();
  if (_ph) {
    S.morphT = _ph.i >= 2 ? 1 : 0;
    if (S.sim.i !== _ph.i) { S.sim.i = _ph.i; simCam(_ph.i); molLabels(); }
  } else if (S.sim && S.sim.i >= 0) { S.sim.i = -1; S.morphT = 0; camForStage(); molLabels(); }
  S.morph += (S.morphT - S.morph) * Math.min(1, dt * 2.2);
  const cap = $('#cap');
  if (_ph) { const txt = (SIMTXT[S.drug.target.kind] || SIMTXT.enzyme)[_ph.i]; cap.textContent = txt; cap.hidden = false; }
  else cap.hidden = true;
  camBody.step(0.1); camMol.step(0.1);
  tickVitals(dt); if (innerWidth > 900 && !$('#vit').hidden) drawPhys(t);
  eng.clear();
  const gl = eng.gl;
  const bf = 1 - S.fade, mf = S.fade;
  let VP = null;
  if (bf > 0.02 && S.mode === 'body' || (bf > 0.02 && S.fade < 0.995)) {
    const q = camBody.vp(asp, 0.1, 160); VP = q.VP;
    drawBody(q.VP, q.eye, Math.min(1, bf * 1.3));
  }
  if (mf > 0.012 && S.prot) {
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const q = camMol.vp(asp, 0.05, 400); VP = q.VP;
    drawMol(q.VP, q.eye, Math.min(1, mf * 1.3));
  }
  if (VP) placeLabels(VP, $('#gl').width, $('#gl').height);
  $('#labels').style.opacity = Math.abs(S.fade - wantFade) < 0.08 ? 1 : 0;
  if (live) requestAnimationFrame(frame); else running = false;
}

/* ------------------------------------------------------------------ boot */
function buildChips() {
  const c = $('#chips');
  for (const d of DRUGS) {
    const b = el('button', 'chip', `<i></i>${esc(d.he)}<small>${d.cites}</small>`);
    b.style.setProperty('--c', SYS[d.sys].c); b.dataset.id = d.id;
    b.setAttribute('role', 'tab');
    b.onclick = () => selectDrug(d);
    c.appendChild(b);
  }
}
$('#give').onclick = () => {
  S.give = S.give ? 0 : 1;
  $('#give').textContent = S.give ? 'בטל את ההשפעה' : 'תן את התרופה';
  $('#give').classList.toggle('on', !!S.give);
};
$('#burger').onclick = () => root.classList.toggle('min');
camBody.attach($('#gl')); camMol.attach($('#gl'));

self.__x3={S,eng,camBody,camMol,setStage,selectDrug,DRUGS};
let started = false, live = false;
async function open(id) {
  const d = DRUGS.find(x => x.id === id) || DRUGS[0];
  live = true;
  if (!started) {
    started = true; buildChips();
    try { await loadBody(); } catch (e) { started = false; $('#chips').textContent = ''; $('#pmsg').textContent = 'המודל לא נטען. בדקו את החיבור לאינטרנט ונסו שוב.'; return; }
    prog('מוכן', 1); await selectDrug(d); camBody.snap();
    $('#load').classList.add('gone'); setTimeout(() => $('#load').remove(), 800);
  } else if (S.body) await selectDrug(d);
  last = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); }
}
return { open, close() { live = false; } };
}
