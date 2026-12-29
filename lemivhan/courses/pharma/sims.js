// Simulations. Each: SIM[name](root, ch) builds its own controls and drawing.
export const INK = '#23112b';
export const BEADS = ['#ff4f3d', '#ffc21a', '#2f9bff', '#ff7ab5', '#17b8a6', '#8b7bff'];
const $ = (r, s) => r.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt = (x, d) => { if (!isFinite(x)) return '∞'; const a = Math.abs(x); d ??= a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3; return String(+x.toFixed(d)).replace(/\B(?=(\d{3})+(?!\d)(?<!\.\d*))/g, ','); };
export { fmt };
let uid = 0;

// ---------- controls ----------
const slider = (o) => { const id = 'r' + (++uid); return `<label class="sl" for="${id}"><span>${o.l}</span><output id="${id}o"></output><input type="range" id="${id}" data-k="${o.k}" min="${o.min}" max="${o.max}" step="${o.step || 'any'}" value="${o.v}"></label>`; };
const seg = (k, opts, v) => `<div class="seg" data-seg="${k}" role="group">${opts.map(([id, t]) => `<button data-v="${id}" aria-pressed="${id === v}">${t}</button>`).join('')}</div>`;
const read = (items) => `<div class="rd">${items.map(([k, l]) => `<div><b data-r="${k}"></b><span>${l}</span></div>`).join('')}</div>`;
function wire(root, st, show, upd) {
  const put = () => { root.querySelectorAll('input[type=range]').forEach(i => { const f = show[i.dataset.k]; $(root, '#' + i.id + 'o').innerHTML = `<bdi dir="ltr">${f ? f(st[i.dataset.k]) : fmt(st[i.dataset.k])}</bdi>`; i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); }); root.querySelectorAll('[data-seg]').forEach(s => s.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(st[s.dataset.seg]) === b.dataset.v))); };
  const go = (why) => { put(); upd(why); };
  root.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; st[k] = +e.target.value; go(k); });
  root.addEventListener('click', e => { const b = e.target.closest('[data-seg] button'); if (!b) return; const s = b.closest('[data-seg]').dataset.seg; st[s] = b.dataset.v; go(s); });
  return { go, set(o) { Object.assign(st, o); root.querySelectorAll('input[type=range]').forEach(i => { if (i.dataset.k in o) i.value = o[i.dataset.k]; }); go('set'); } };
}
const rd = (root, o) => { for (const k in o) { const e = $(root, `[data-r="${k}"]`); if (e) e.innerHTML = `<bdi dir="ltr">${o[k]}</bdi>`; } };
const say = (root, t) => { const e = $(root, '.say'); if (e && e.innerHTML !== t) e.innerHTML = t; };

// ---------- svg charts, drawn at the element's own width ----------
export function chart(el, o) {
  const W = Math.max(260, el.clientWidth || 600), H = o.h || Math.min(320, Math.max(230, W * .52)), L = 46, R = 24, T = 16, B = 40;
  const [x0, x1] = o.x, [y0, y1] = o.y, ly = o.logy, lx = o.logx, lg = Math.log10;
  const X = v => L + (lx ? (lg(v) - lg(x0)) / (lg(x1) - lg(x0)) : (v - x0) / (x1 - x0)) * (W - L - R);
  const Y = v => H - B - (ly ? (lg(Math.max(v, y0)) - lg(y0)) / (lg(y1) - lg(y0)) : (v - y0) / (y1 - y0)) * (H - T - B);
  const cid = 'c' + (++uid); let s = `<defs><clipPath id="${cid}"><rect x="${L}" y="${T - 4}" width="${W - L - R}" height="${H - T - B + 4}"/></clipPath></defs>`;
  if (o.band) s += `<rect x="${L}" y="${Y(o.band[1])}" width="${W - L - R}" height="${Y(o.band[0]) - Y(o.band[1])}" fill="${o.bandc || '#d9f5ec'}"/>` + (o.bandl ? `<text x="${W - R - 6}" y="${Y(o.band[1]) + 16}" text-anchor="end" class="ct" fill="#0b6b52">${o.bandl}</text>` : '');
  const tick = (a, b, n) => { const st = (b - a) / n, m = 10 ** Math.floor(lg(st)), f = [1, 2, 2.5, 5, 10].find(q => q * m >= st) * m, r = []; for (let v = Math.ceil(a / f) * f; v <= b + 1e-9; v += f) r.push(+v.toFixed(6)); return r; };
  const dec = (a, b) => { const r = []; for (let p = Math.ceil(lg(a) - 1e-9); p <= lg(b) + 1e-9; p++) r.push(10 ** p); return r; };
  if (!o.noy) (ly ? dec(y0, y1) : tick(y0, y1, 4)).forEach(v => s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#23112b14"/><text x="${L - 7}" y="${Y(v) + 4}" text-anchor="end" class="ct">${fmt(v)}</text>`);
  if (!o.nox) (lx ? dec(x0, x1) : (o.xt || tick(x0, x1, W < 420 ? 4 : 7))).forEach(v => s += `<text x="${X(v)}" y="${H - B + 17}" text-anchor="middle" class="ct">${fmt(v)}</text>`);
  s += `<path d="M${L},${T - 4}V${H - B}H${W - R}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  s += `<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle" class="ct cl">${o.xl || ''}</text>` + (o.yl ? `<text transform="translate(12 ${(H - B + T) / 2}) rotate(-90)" text-anchor="middle" class="ct cl">${o.yl}</text>` : '');
  (o.s || []).forEach(q => { const n = q.n || 220, p = []; if (q.pts) q.pts.forEach(a => p.push(a)); else for (let i = 0; i <= n; i++) { const t = i / n, v = lx ? 10 ** (lg(x0) + t * (lg(x1) - lg(x0))) : x0 + t * (x1 - x0); if (q.to && v > q.to) break; if (q.from && v < q.from) continue; p.push([v, q.f(v)]); }
    const dd = p.map((a, i) => (i ? 'L' : 'M') + X(a[0]).toFixed(1) + ',' + Math.max(-50, Math.min(H + 50, Y(a[1]))).toFixed(1)).join('');
    if (q.fill) s += `<path clip-path="url(#${cid})" d="${dd}L${X(p.at(-1)[0])},${H - B}L${X(p[0][0])},${H - B}Z" fill="${q.fill}"/>`;
    s += `<path clip-path="url(#${cid})" d="${dd}" fill="none" stroke="${q.c}" stroke-width="${q.w || 3}" stroke-linejoin="round" stroke-linecap="round" ${q.d ? `stroke-dasharray="${q.d}"` : ''}/>`; });
  (o.v || []).forEach(q => s += `<line x1="${X(q.x)}" x2="${X(q.x)}" y1="${q.y === undefined ? T : Y(q.y)}" y2="${H - B}" stroke="${q.c || INK}" stroke-width="1.5" stroke-dasharray="3 4"/>` + (q.l ? `<text x="${X(q.x) + (q.dx ?? 5)}" y="${q.ty ? Y(q.ty) : T + 8}" text-anchor="${q.a || 'start'}" class="ct cb" fill="${q.c || INK}">${q.l}</text>` : ''));
  (o.m || []).forEach(q => s += `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="${q.r || 6}" fill="${q.c || INK}" stroke="#fff" stroke-width="2"/>`);
  (o.t || []).forEach(q => s += `<text x="${X(q.x)}" y="${Y(q.y) + (q.dy || 0)}" text-anchor="${q.a || 'middle'}" class="ct cb" fill="${q.c || INK}">${q.t}</text>`);
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${(o.aria || o.yl || 'גרף').replace(/"/g, '')}">${s}</svg>`;
}
const sized = (el, fn) => { let w = 0; const sizeWatch = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) > 2) { w = el.clientWidth; fn(); } }); sizeWatch.observe(el); };

// ---------- bead canvas ----------
const sprites = {};
function sprite(c) { if (sprites[c]) return sprites[c]; const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
  g.fillStyle = c; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.save(); g.clip();
  let r = g.createRadialGradient(24, 20, 4, 32, 32, 34); r.addColorStop(0, '#ffffff70'); r.addColorStop(.45, '#ffffff00'); r.addColorStop(1, '#0000003a'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#ffffffd0'; g.beginPath(); g.ellipse(22, 17, 8, 5, -.6, 0, 7); g.fill(); g.restore(); return sprites[c] = s; }
export const bead = (g, x, y, r, c, a = 1) => { g.globalAlpha = a; g.drawImage(sprite(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
export function stage(cv, ratio, draw) { // draw(g,W,H,dt,t)
  const g = cv.getContext('2d'); let W = 0, H = 0, on = false, last = 0, raf = 0;
  const fit = () => { const w = cv.clientWidth; if (!w) return; const h = Math.round(typeof ratio === 'function' ? ratio(w) : w * ratio), d = Math.min(2, devicePixelRatio || 1); if (w === W && h === H) return; W = w; H = h; cv.style.height = h + 'px'; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); api.W = W; api.H = H; api.onfit?.(); if (!on) one(); };
  const one = () => { if (!W) return; g.clearRect(0, 0, W, H); draw(g, W, H, 0, last / 1000); };
  const loop = t => { if (!cv.isConnected) return; raf = 0; if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; g.clearRect(0, 0, W, H); draw(g, W, H, dt, t / 1000); raf = requestAnimationFrame(loop); };
  const api = { W, H, one, fit, step(dt) { g.clearRect(0, 0, W, H); draw(g, W, H, dt, (last += dt * 1000) / 1000); } };
  const canvasSize = new ResizeObserver(fit); canvasSize.observe(cv);
  const inView = new IntersectionObserver(e => { on = e.at(-1).isIntersecting && !window.__hold; if (on && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '80px' }); inView.observe(cv);
  cv._api = api; return api;
}
const txt = (g, s, x, y, size, c = INK, al = 'center', w = 700, ltr) => { g.font = `${w} ${size}px "IBM Plex Sans Hebrew",Arial,sans-serif`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.direction = ltr ? 'ltr' : 'rtl'; g.fillText(s, x, y); };
const big = (g, s, x, y, size, c = INK, al = 'center') => { g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = size * .16; g.font = `700 ${size}px Karantina,"IBM Plex Sans Hebrew",Arial`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.direction = 'ltr'; g.strokeText(s, x, y); g.fillText(s, x, y); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };

export const SIM = {};

// ---------- 1. journey ----------
function journey(root, ch, cyclo) {
  const R0 = cyclo ? [['cy', 'רגיל'], ['gj', 'עם מיץ אשכוליות']] : [['po', 'דרך הפה'], ['sl', 'תת־לשוני'], ['iv', 'לווריד']];
  const st = { r: R0[0][0], ab: 85, gw: 75, lv: 70 };
  root.innerHTML = `<canvas aria-label="100 מולקולות במסלול מהמעי דרך הכבד לדם"></canvas><div class="ctl">${seg('r', R0, st.r)}<button class="go" data-go>לתת מנה</button>${cyclo ? '' : slider({ l: 'נספג מהמעי', k: 'ab', min: 10, max: 100, step: 1, v: 85 }) + slider({ l: 'שורד את דופן המעי', k: 'gw', min: 10, max: 100, step: 1, v: 75 }) + slider({ l: 'שורד את הכבד', k: 'lv', min: 10, max: 100, step: 1, v: 70 })}</div>${read([['f', 'זמינות ביולוגית F'], ['l', 'אבדו בדרך']])}<p class="say" aria-live="polite"></p>`;
  const cv = $(root, 'canvas'), cnt = { fec: 0, gut: 0, liv: 0, pl: 0 }; let B = [], P = {};
  const alloc = () => { if (st.r === 'cy') return { fec: 14, gut: 51, liv: 8, pl: 27 }; if (st.r === 'gj') return { fec: 14, gut: 14, liv: 17, pl: 55 }; if (st.r === 'iv') return { fec: 0, gut: 0, liv: 0, pl: 100 }; if (st.r === 'sl') return { fec: 0, gut: 0, liv: 0, pl: 100 };
    const a = Math.round(st.ab), g = Math.round(a * st.gw / 100), l = Math.round(g * st.lv / 100); return { fec: 100 - a, gut: a - g, liv: g - l, pl: l }; };
  const lay = (W, H) => { const v = W < 560; P = v ? { v, mouth: [.8, .07], gut: [.5, .3], wall: [.5, .43], fec: [.14, .3], liv: [.5, .57], pl: [.5, .8] } : { v, mouth: [.93, .2], gut: [.72, .62], wall: [.6, .62], fec: [.72, .93], liv: [.44, .4], pl: [.16, .56] }; for (const k in P) if (k !== 'v') P[k] = [P[k][0] * W, P[k][1] * H]; };
  const path = b => { const e = { fec: [P.mouth, P.gut, P.fec], gut: [P.mouth, P.gut, P.wall], liv: [P.mouth, P.gut, P.wall, P.liv], pl: st0 === 'iv' ? [[P.pl[0] + (P.v ? P.pl[0] * .8 : 0), P.pl[1] - (P.v ? 0 : P.pl[1] * .8)], P.pl] : st0 === 'sl' ? [P.mouth, P.v ? [P.mouth[0] * 1.12, P.pl[1] * .8] : [P.pl[0] * 1.6, P.mouth[1] * .5], P.pl] : [P.mouth, P.gut, P.wall, P.liv, P.pl] }; return e[b.to]; };
  let st0 = st.r;
  const api = stage(cv, w => w < 560 ? w * 1.18 : w * .46, (g, W, H, dt, t) => {
    lay(W, H); const s = P.v ? W / 420 : W / 900, D = ch.d;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const pipe = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w * s; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
    const sl = '#ffffff66'; pipe([P.mouth, P.gut, P.fec], 34, sl); pipe([P.gut, P.liv, P.pl], 34, sl);
    if (st.r === 'sl') pipe(P.v ? [P.mouth, [P.mouth[0] * 1.12, P.pl[1] * .8], P.pl] : [P.mouth, [P.pl[0] * 1.6, P.mouth[1] * .5], P.pl], 22, sl);
    // gut coil
    const [gx, gy] = P.gut; g.strokeStyle = '#ffd9cf'; g.lineWidth = 30 * s; g.beginPath(); const gw = 74 * s; g.moveTo(gx + gw, gy - 48 * s); for (let i = 0; i < 4; i++) { const y = gy - 48 * s + i * 32 * s, d = i % 2 ? -1 : 1; g.lineTo(gx - gw * d, y); if (i < 3) g.quadraticCurveTo(gx - (gw + 26 * s) * d, y + 16 * s, gx - gw * d, y + 32 * s); } g.stroke(); g.strokeStyle = '#f5a797'; g.lineWidth = 2 * s; g.setLineDash([4 * s, 7 * s]); g.stroke(); g.setLineDash([]);
    // liver
    const [lx, lly] = P.liv; g.save(); g.translate(lx, lly); g.scale(s, s); g.fillStyle = D; g.beginPath(); g.moveTo(-86, -30); g.bezierCurveTo(-60, -70, 50, -66, 90, -40); g.bezierCurveTo(112, -20, 70, 14, 26, 26); g.bezierCurveTo(-6, 40, -40, 62, -74, 44); g.bezierCurveTo(-104, 26, -102, -8, -86, -30); g.fill(); g.fillStyle = '#ffffff1c'; g.beginPath(); g.moveTo(-78, -28); g.bezierCurveTo(-50, -58, 40, -56, 76, -40); g.bezierCurveTo(30, -44, -40, -36, -78, -4); g.fill(); g.restore();
    // blood
    const [px, py] = P.pl; g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 74 * s, 0, 7); g.fill(); g.strokeStyle = D; g.lineWidth = 5 * s; g.stroke();
    const fs = Math.max(13, 15 * s), nb = Math.max(26, 44 * s);
    txt(g, 'מעי', gx, gy - 84 * s, fs); txt(g, 'כבד', lx - 4 * s, lly - 4 * s, fs, '#fff'); txt(g, 'הדם הכללי', px, py + 92 * s, fs);
    txt(g, st.r === 'iv' ? '' : 'פה', P.mouth[0] + (P.v ? -44 * s : 0), P.mouth[1] - (P.v ? 0 : 40 * s), fs);
    const lost = (n, l, x, y) => { if (!n) return; g.font = `700 ${fs}px "IBM Plex Sans Hebrew",Arial`; const w = Math.max(74 * s, g.measureText(l).width + 46 * s + 8); rr(g, x - w / 2, y - 15 * s - 2, w, 30 * s + 4, 20); g.fillStyle = '#23112be0'; g.fill(); txt(g, `${l} ${n}`, x, y + 1, fs, '#fff'); };
    lost(cnt.fec, 'לא נספג', P.fec[0] + (P.v ? 20 * s : -70 * s), P.fec[1] + (P.v ? 70 * s : -6 * s)); lost(cnt.gut, 'במעי', gx + (P.v ? 120 * s : -10 * s), gy + (P.v ? 86 * s : 70 * s)); lost(cnt.liv, 'בכבד', lx + (P.v ? 110 * s : 10 * s), lly + 62 * s);
    for (const b of B) { b.t += dt * b.v; const pts = path(b); if (b.t >= pts.length - 1) { if (!b.in) { b.in = 1; cnt[b.to]++; rd(root, { f: cnt.pl + '%', l: cnt.fec + cnt.gut + cnt.liv }); if (cnt.pl + cnt.fec + cnt.gut + cnt.liv === 100) end(); } }
      if (b.t < 0) continue; const u = Math.min(b.t, pts.length - 1.0001), i = Math.floor(u), f = u - i, A = pts[i], C = pts[i + 1]; let x = A[0] + (C[0] - A[0]) * f + b.jx * 13 * s, y = A[1] + (C[1] - A[1]) * f + b.jy * 13 * s, al = 1, r = 6.4 * s + 1, c = ch.id === 'c1' ? '#ffd42e' : '#ff4f3d';
      if (b.in) { b.age += dt; if (b.to === 'pl') { const q = b.a + t * .5 * b.w; x = px + Math.cos(q) * b.rr * 56 * s; y = py + 8 * s + Math.sin(q) * b.rr * 50 * s; } else { al = Math.max(0, 1 - b.age * 1.2); c = '#8d8392'; r *= 1 + b.age; } }
      if (al > 0) bead(g, x, y, r, c, al); }
    big(g, String(cnt.pl), px, py + 10 * s, nb * 1.5, D);
  });
  const end = () => { const F = cnt.pl; say(root, st0 === 'iv' ? 'הכול הגיע. במתן לווריד F הוא תמיד 100%.' : st0 === 'sl' ? 'בהדגמה כל מה שנספג מתחת ללשון הגיע ישר לדם, בלי לעבור בכבד. במציאות חלק נבלע, ולכן פנטניל תת־לשוני מגיע ל־54%.' : st0 === 'cy' ? 'רק 27%. לכן המנה הפומית צריכה להיות בערך פי 4 מהוורידית.' : st0 === 'gj' ? 'אותה מנה בדיוק, חשיפה כפולה. עם TI של 2 זו כבר סכנה.' : `מתוך 100 מולקולות הגיעו ${F}. זו הזמינות הביולוגית. כל תחנה לקחה חלק ממה שהגיע אליה.`); };
  const fire = () => { st0 = st.r; const a = alloc(); for (const k in cnt) cnt[k] = 0; const L = []; for (const k in a) for (let i = 0; i < a[k]; i++) L.push(k); for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } B = L.map((to, i) => ({ to, t: -i * .022, v: .75 + Math.random() * .25, jx: Math.random() * 2 - 1, jy: Math.random() * 2 - 1, a: Math.random() * 7, rr: .25 + Math.random() * .75, w: Math.random() < .5 ? 1 : -1, age: 0 })); rd(root, { f: '0%', l: 0 }); say(root, ''); if (still) { B.forEach(b => b.t = 9); api.step(.01); } };
  wire(root, st, { ab: v => v + '%', gw: v => v + '%', lv: v => v + '%' }, why => { if (why !== 'init') fire(); }).go('init'); $(root, '[data-go]').onclick = fire; fire(); root._fire = fire;
}
SIM.journey = (r, c) => journey(r, c); SIM.cyclo = (r, c) => journey(r, c, 1);

// ---------- 2. receptor families ----------
SIM.fam = (root, ch) => {
  const F = [['ion', 'תעלה יונית', 'אלפיות שנייה', 8, 'הקישור פותח תעלה ויונים זורמים.', 'ניקוטיני לאצטילכולין'], ['g', 'צמוד חלבון G', 'שניות', 38, 'חלבון G מפעיל אנזים או תעלה דרך שליח שניוני.', 'מוסקריני לאצטילכולין'], ['k', 'קשור לקינאז', 'שעות', 82, 'זרחון חלבונים בתא, ואז שינוי בביטוי גנים.', 'קולטן לציטוקינים'], ['n', 'גרעיני', 'שעות', 96, 'התרופה נכנסת לתא, והקולטן נקשר ל־DNA ומשנה ביטוי גנים.', 'קולטן לאסטרוגן']];
  const pic = { ion: '<path d="M0 46h34M76 46h34M0 66h34M76 66h34" /><path class="f" d="M34 24q14 32 0 64h12q8-32 0-64zM76 24q-14 32 0 64H64q-8-32 0-64z"/><path d="M55 8v84m-7-9 7 9 7-9"/>', g: '<path d="M0 46h12M98 46h12M0 66h12M98 66h12"/><path d="M14 30v52q6 10 12 0V34q6-10 12 0v48q6 10 12 0V34q6-10 12 0v48q6 10 12 0V34q6-10 12 0v48" /><circle class="f" cx="50" cy="104" r="10"/><circle class="f" cx="68" cy="106" r="8"/>', k: '<path d="M0 46h34M76 46h34M0 66h34M76 66h34"/><path class="f" d="M38 14h12v70H38zM60 14h12v70H60z"/><circle class="f" cx="44" cy="100" r="9"/><circle class="f" cx="66" cy="100" r="9"/>', n: '<path d="M6 30Q55-8 104 30"/><circle cx="55" cy="74" r="36"/><path d="M30 74q8-12 16 0t16 0 16 0M30 74q8 12 16 0t16 0 16 0"/><circle class="f" cx="55" cy="56" r="8"/>' };
  root.innerHTML = `<div class="fam">${F.map((f, i) => `<button data-i="${i}" aria-pressed="${!i}"><svg viewBox="-4 -4 118 124" aria-hidden="true">${pic[f[0]]}</svg><b>${f[1]}</b><i style="--w:${f[3]}%"></i><span>${f[2]}</span></button>`).join('')}</div><p class="say"></p>`;
  const pick = i => { root.querySelectorAll('.fam button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); say(root, `<strong>${F[i][1]}.</strong> ${F[i][4]} דוגמה: ${F[i][5]}.`); };
  root.addEventListener('click', e => { const b = e.target.closest('.fam button'); if (b) pick(+b.dataset.i); }); pick(0);
};

// ---------- amplification ----------
SIM.amp = (root, ch) => {
  const L = [['אדרנלין על קולטן בטא', 1], ['חלבוני Gs', 4], ['אדנילאט ציקלאז', 4], ['cAMP', 40], ['חלבונים מזורחנים', 160]]; let k = 0, hot = 0;
  root.innerHTML = `<canvas aria-label="הגברת אות לאורך חמישה שלבים"></canvas><div class="ctl"><button class="go" data-go>השלב הבא</button><button class="alt" data-re>מההתחלה</button></div><p class="say" aria-live="polite"></p>`;
  const cv = $(root, 'canvas'); const api = stage(cv, w => w < 560 ? 330 : 300, (g, W, H, dt, t) => { hot = Math.min(1, hot + dt * 1.4); L.forEach(([n, c], i) => { const y = 34 + i * (H - 60) / 4, act = i <= k; const lab = W < 560 ? 118 : 190; txt(g, n, W - 12, y, W < 560 ? 13 : 16, act ? INK : '#23112b66', 'right', 700, false);
      if (!act) return; const p = i === k ? hot : 1, x0 = 22, x1 = W - lab - 34, cols = Math.min(c, W < 560 ? 40 : 54), rows = Math.ceil(c / cols), r = c > 40 ? 3 : c > 4 ? 4.4 : 11; for (let j = 0; j < c; j++) { const cx = c === 1 ? (x0 + x1) / 2 : x0 + ((j % cols) + .5) * (x1 - x0) / cols, cy = y + (Math.floor(j / cols) - (rows - 1) / 2) * 10; const q = Math.max(0, Math.min(1, p * 1.6 - j / c * .6)); if (q > 0) bead(g, (x0 + x1) / 2 + (cx - (x0 + x1) / 2) * q, cy - (1 - q) * 40, r, BEADS[[0, 1, 4, 2, 5][i]], q); } }); });
  const T = ['מולקולה אחת נקשרה.', 'קולטן אחד מפעיל כמה חלבוני G, אחד אחרי השני. זו הגברה.', 'כל חלבון Gs מפעיל אנזים אחד. כאן **אין** הגברה.', 'כל אנזים מייצר המון cAMP. זו ההגברה הגדולה.', 'cAMP מפעיל קינאז A, שמזרחן הרבה חלבונים.'].map(s => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'));
  const s = n => { k = n; hot = still ? 1 : 0; say(root, T[k]); $(root, '[data-go]').disabled = k === 4; api.one(); }; $(root, '[data-go]').onclick = () => s(Math.min(4, k + 1)); $(root, '[data-re]').onclick = () => s(0); s(0);
};

const hill = (c, ec, em, n = 1.2) => em * c ** n / (ec ** n + c ** n);
// ---------- 3. curves ----------
SIM.curves = (root, ch) => {
  const st = { ex: .3, mx: 90, ey: 1.4, my: 90 };
  root.innerHTML = `<div class="plot"></div><div class="ctl two">${slider({ l: 'EC50 של X', k: 'ex', min: -1, max: 2.6, v: .3 })}${slider({ l: 'Emax של X', k: 'mx', min: 20, max: 100, step: 1, v: 90 })}${slider({ l: 'EC50 של Y', k: 'ey', min: -1, max: 2.6, v: 1.4 })}${slider({ l: 'Emax של Y', k: 'my', min: 20, max: 100, step: 1, v: 90 })}</div><p class="say big" aria-live="polite"></p>`;
  const el = $(root, '.plot'), dr = () => { const a = 10 ** st.ex, b = 10 ** st.ey; chart(el, { x: [.01, 10000], y: [0, 105], logx: 1, xl: 'ריכוז (סקאלה לוגריתמית)', yl: '% אפקט', s: [{ f: c => hill(c, b, st.my), c: '#2f7fe0' }, { f: c => hill(c, a, st.mx), c: '#d6301f' }], v: [{ x: a, y: st.mx / 2, c: '#d6301f' }, { x: b, y: st.my / 2, c: '#2f7fe0' }], m: [{ x: a, y: st.mx / 2, c: '#d6301f' }, { x: b, y: st.my / 2, c: '#2f7fe0' }], t: [{ x: 7000, y: st.mx, t: 'X', c: '#d6301f', dy: -7 }, { x: 2500, y: st.my, t: 'Y', c: '#2f7fe0', dy: -7 }], aria: 'שתי עקומות ריכוז תגובה' });
    const p = Math.abs(st.ex - st.ey) < .08 ? 'פוטנטיות שווה' : `${st.ex < st.ey ? 'X' : 'Y'} פוטנטית יותר`, e = Math.abs(st.mx - st.my) < 3 ? 'יעילות שווה' : `${st.mx > st.my ? 'X' : 'Y'} יעילה יותר`; say(root, `${p}. ${e}.`); };
  const w = wire(root, st, { ex: v => fmt(10 ** v), ey: v => fmt(10 ** v), mx: v => v + '%', my: v => v + '%' }, dr); w.go(); sized(el, dr);
};

// ---------- antagonists ----------
SIM.antag = (root, ch) => {
  const st = { m: 'none', c: .8 }, EC = 10;
  root.innerHTML = `<canvas aria-label="קולטנים על ממברנה"></canvas><div class="plot"></div><div class="ctl">${seg('m', [['none', 'אגוניסט לבד'], ['comp', '+ תחרותי'], ['nonc', '+ לא תחרותי'], ['part', 'אגוניסט חלקי']], 'none')}${slider({ l: 'ריכוז אגוניסט', k: 'c', min: -1, max: 4, v: .8 })}</div><p class="say" aria-live="polite"></p>`;
  const N = 12, ec = () => st.m === 'comp' ? EC * 12 : EC, em = () => st.m === 'nonc' ? 50 : st.m === 'part' ? 45 : 100, cv = $(root, 'canvas'), el = $(root, '.plot');
  const ord = [5, 9, 2, 7, 11, 0, 4, 8, 1, 10, 6, 3], blk = [1, 3, 6, 8, 10, 11]; const fl = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * 7, v: .02 + Math.random() * .04 }));
  stage(cv, w => Math.min(210, w * .4), (g, W, H, dt, t) => { const C = 10 ** st.c, occ = C / (ec() + C), my = H * .7, s = W / N; rr(g, 0, my, W, 26, 0); g.fillStyle = '#fff8'; g.fill(); g.fillStyle = ch.d; for (let x = 6; x < W; x += 13) { g.beginPath(); g.arc(x, my + 3, 4, 0, 7); g.arc(x, my + 23, 4, 0, 7); g.fill(); }
    const comp = st.m === 'comp', nonc = st.m === 'nonc', free = nonc ? ord.filter(i => !blk.includes(i)) : ord, nA = Math.round((nonc ? 12 : 12) * occ), aSet = new Set((nonc ? ord : ord).slice(0, nA)), rest = ord.filter(i => !aSet.has(i)), aB = comp ? new Set(rest.slice(0, Math.round(rest.length * .85))) : new Set();
    for (let i = 0; i < N; i++) { const x = (i + .5) * s, r = Math.min(15, s * .33), on = aSet.has(i) && !(nonc && blk.includes(i)); g.fillStyle = on ? '#fff' : ch.d; rr(g, x - r * 1.15, my - r * .7, r * 2.3, 40 + r, 9); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, my - r * .7, r * .95, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
      if (nonc && blk.includes(i)) { g.fillStyle = INK; rr(g, x + r * .7, my + 4, r * 1.1, r * 1.1, 3); g.fill(); }
      if (aSet.has(i)) bead(g, x, my - r * .75, r * .85, '#ff4f3d'); else if (aB.has(i)) { g.fillStyle = INK; g.beginPath(); g.arc(x, my - r * .75, r * .82, 0, 7); g.fill(); }
      if (on) { const f = st.m === 'part' ? .45 : 1; g.fillStyle = '#ffffff'; g.globalAlpha = .5 + .5 * Math.sin(t * 5 + i); g.beginPath(); g.moveTo(x - 7 * f, my + 48); g.lineTo(x + 7 * f, my + 48); g.lineTo(x, my + 48 + 11 * f); g.fill(); g.globalAlpha = 1; } }
    const nf = Math.round(4 + (st.c + 1) * 9); fl.slice(0, nf).forEach((p, i) => { p.a += dt * (i % 2 ? 1 : -1); p.x = (p.x + Math.cos(p.a) * p.v * dt + 1) % 1; p.y = Math.max(0, Math.min(1, p.y + Math.sin(p.a) * p.v * 2 * dt)); bead(g, p.x * W, 8 + p.y * (my - 42), 5, '#ff4f3d'); });
    if (comp || nonc) fl.slice(-14).forEach(p => { g.fillStyle = INK; const X = (p.x + .3) % 1 * W, Y = 8 + p.y * (my - 42); g.beginPath(); if (nonc) g.rect(X - 4, Y - 4, 8, 8); else g.arc(X, Y, 5, 0, 7); g.fill(); }); });
  const dr = () => { const C = 10 ** st.c, y = hill(C, ec(), em(), 1); chart(el, { h: 220, x: [.1, 10000], y: [0, 108], logx: 1, xl: 'ריכוז אגוניסט (לוגריתמי)', yl: '% אפקט', s: [{ f: c => hill(c, EC, 100, 1), c: '#23112b44', w: 2, d: st.m === 'none' ? '' : '5 5' }, { f: c => hill(c, ec(), em(), 1), c: ch.d }], m: [{ x: C, y, c: '#ff4f3d', r: 8 }], aria: 'עקומת ריכוז תגובה עם אנטגוניסט' });
    say(root, { none: 'אגוניסט מלא. יותר ריכוז, יותר קולטנים תפוסים, יותר אפקט, עד לרוויה.', comp: st.c > 3 ? 'הצפתם באגוניסט, והאנטגוניסט נדחק. האפקט המרבי חזר.' : 'העיגול הכהה יושב באותו אתר. העקומה זזה ימינה. נסו להעלות את הריכוז עד הסוף.', nonc: st.c > 3 ? 'גם בריכוז ענק האפקט נתקע בחצי. הקולטנים החסומים לא יחזרו.' : 'הריבוע הכהה נקשר לאתר אחר ומשתק את הקולטן, גם אם האגוניסט יושב בו.', part: 'כל הקולטנים יכולים להיתפס, אבל כל אחד מופעל רק בחלקו.' }[st.m]); };
  wire(root, st, { c: v => fmt(10 ** v) }, dr).go(); sized(el, dr);
};

// ---------- therapeutic window ----------
SIM.window = (root, ch) => {
  const st = { t: 1.8, c: 1.2 }, EC = 10;
  root.innerHTML = `<div class="plot"></div><div class="ctl">${slider({ l: 'TC50 (רעילות)', k: 't', min: 1, max: 3.2, v: 1.8 })}${slider({ l: 'הריכוז שבחרתם', k: 'c', min: 0, max: 3.6, v: 1.2 })}</div>${read([['ti', 'אינדקס טיפולי'], ['e', 'אפקט רצוי'], ['x', 'רעילות']])}<p class="say" aria-live="polite"></p>`;
  const el = $(root, '.plot'), dr = () => { const T = 10 ** st.t, C = 10 ** st.c, e = hill(C, EC, 100, 2.2), x = hill(C, T, 100, 2.2), TI = T / EC; chart(el, { x: [1, 4000], y: [0, 105], logx: 1, xl: 'ריכוז (לוגריתמי)', yl: '% תגובה', s: [{ f: c => hill(c, EC, 100, 2.2), c: '#0f8f7a' }, { f: c => hill(c, T, 100, 2.2), c: '#d6301f' }], v: [{ x: C, c: INK }], m: [{ x: C, y: e, c: '#0f8f7a' }, { x: C, y: x, c: '#d6301f' }, { x: EC, y: 50, c: '#0f8f7a', r: 4 }, { x: T, y: 50, c: '#d6301f', r: 4 }], t: [{ x: EC * .8, y: 50, t: 'EC50', c: '#0f8f7a', a: 'end', dy: 4 }, { x: T * 1.25, y: 50, t: 'TC50', c: '#d6301f', a: 'start', dy: 4 }], aria: 'עקומת אפקט ועקומת רעילות' }); rd(root, { ti: fmt(TI, 1), e: Math.round(e) + '%', x: Math.round(x) + '%' });
    say(root, TI < 1.3 ? 'שתי העקומות כמעט חופפות. אין כאן טיפול בטוח.' : e > 75 && x < 10 ? 'מצאתם מקום טוב: הרבה אפקט, מעט רעילות.' : TI <= 2.5 ? 'חלון צר. כל עלייה באפקט מביאה איתה רעילות.' : x > 25 ? 'גבוה מדי. חלק גדול כבר בתחום הרעיל.' : e < 40 ? 'נמוך מדי. כמעט אין השפעה.' : 'יש אפקט. נסו לעלות עוד קצת בלי להיכנס לאדום.'); };
  wire(root, st, { t: v => fmt(10 ** v), c: v => fmt(10 ** v) }, dr).go(); sized(el, dr);
};

// ---------- 4. distribution ----------
SIM.dist = (root, ch) => {
  const D = [['אוונס בלו', 3], ['הפרין', 5], ['אספירין', 11], ['אינולין', 15], ['אנטיפירין', 43], ['דיאזפם', 140], ['דיגוקסין', 420], ['כלורוקווין', 13000]], st = { v: Math.log10(11) };
  root.innerHTML = `<div class="chips">${D.map(d => `<button data-d="${d[1]}">${d[0]}</button>`).join('')}</div><canvas aria-label="100 מולקולות בפלזמה, בנוזל החוץ תאי ובתאים"></canvas><div class="ctl">${slider({ l: 'נפח התפזרות V', k: 'v', min: Math.log10(3), max: Math.log10(13000), v: st.v })}</div>${read([['c', 'ריכוז אחרי מנה של 100 מ״ג']])}<p class="say" aria-live="polite"></p>`;
  const cv = $(root, 'canvas'), B = Array.from({ length: 100 }, (_, i) => ({ i, x: .5, y: Math.random(), z: 0, tx: 0, ty: Math.random(), a: Math.random() * 7, c: BEADS[0] }));
  const split = V => { const p = Math.min(100, 300 / V); if (V <= 14) return [p, 100 - p, 0, 0]; const e = 1100 / V; if (V <= 42) return [p, e, 100 - p - e, 0]; return [p, e, 2800 / V, 100 - p - e - 2800 / V]; };
  const lay = W => { const g = 8, u = (W - 4 * g) / 47; let x = g; return [3, 11, 28].map((w, i) => { const q = Math.max(i ? 0 : 46, u * w * (i ? .98 : 1)), r = [x, q]; x += q + g; return r; }).map((r, i, a) => { const tot = a[2][0] + a[2][1] + g, k = i === 2 ? W - g - r[0] : r[1]; return [r[0], k]; }); };
  const set = () => { const s = split(10 ** st.v); let c = [s[0], s[0] + s[1], s[0] + s[1] + s[2]]; B.forEach(b => { const q = b.i + .5; b.z = q < c[0] ? 0 : q < c[1] ? 1 : q < c[2] ? 2 : 3; b.r = Math.random(); if (b.z === 3) { b.cl = b.i % 5; b.ca = Math.random() * 7; b.cr = Math.sqrt(Math.random()); } }); };
  stage(cv, w => w < 560 ? 250 : 280, (g, W, H, dt, t) => { const z = lay(W), T = 34, h = H - T - 6; const nm = W < 560 ? ['3', '11', '28'] : ['3 ליטר', '11 ליטר', '28 ליטר'], ti = ['פלזמה', W < 560 ? 'חוץ־תאי' : 'נוזל חוץ־תאי', 'בתוך התאים'];
    z.forEach((r, i) => { rr(g, r[0], T, r[1], h, i ? 18 : 14); g.fillStyle = ['#fff', '#ffffffa8', '#ffffff5c'][i]; g.fill(); txt(g, ti[i], r[0] + r[1] / 2, 11, W < 560 ? 12.5 : 14); txt(g, nm[i], r[0] + r[1] / 2, 26, 12, '#23112bb0', 'center', 500); });
    // cells
    const c2 = z[2]; g.fillStyle = ch.d + '22'; for (let k = 0; k < 5; k++) { const cx = c2[0] + c2[1] * [.2, .52, .82, .34, .7][k], cy = T + h * [.28, .24, .34, .74, .76][k], r = Math.min(c2[1] * .15, h * .23); g.beginPath(); g.ellipse(cx, cy, r, r * .9, k, 0, 7); g.fill(); }
    B.forEach(b => { b.a += dt * (.6 + (b.i % 7) * .1); let x, y; if (b.z === 3) { const r = Math.min(c2[1] * .15, h * .23) * .85; x = c2[0] + c2[1] * [.2, .52, .82, .34, .7][b.cl] + Math.cos(b.ca) * b.cr * r; y = T + h * [.28, .24, .34, .74, .76][b.cl] + Math.sin(b.ca) * b.cr * r; } else { const q = z[b.z]; x = q[0] + 8 + b.r * (q[1] - 16) + Math.cos(b.a) * 4; y = T + 10 + b.ty * (h - 20) + Math.sin(b.a * 1.3) * 7; } if (b.px === undefined) { b.px = x; b.py = y; } const k = still ? 1 : Math.min(1, dt * 3.5); b.px += (x - b.px) * k; b.py += (y - b.py) * k; bead(g, b.px, b.py, W < 560 ? 5 : 6.5, b.z ? '#ff4f3d' : '#ff4f3d'); }); });
  const w = wire(root, st, { v: v => fmt(10 ** v, 0) + ' L' }, () => { const V = 10 ** st.v; set(); rd(root, { c: fmt(100 / V) + ' mg/L' }); root.querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.d - V) < V * .02)); say(root, V < 4 ? 'התרופה כלואה בכלי הדם.' : V < 14.5 ? 'יצאה מכלי הדם, כמעט לא נכנסה לתאים.' : V < 43.5 ? 'התפזרה בנוזלי הגוף.' : `V גדול מכל המים שבגוף (42 ליטר). הנפח מדומה: רוב התרופה קשורה לרקמות, והדם כמעט ריק.`); cv._api?.one(); });
  root.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) w.set({ v: Math.log10(+b.dataset.d) }); }); w.go();
};

// ---------- albumin ----------
SIM.prot = (root, ch) => {
  const D = [['ורפרין', 1], ['פורוסמיד', 1], ['פניטואין', 1], ['חומצה סליצילית', 1], ['חומצה ולפרואית', 1], ['נפרוקסן', 1], ['דיאזפם', 2], ['קלוקסצילין', 2], ['גליבנקלמיד', 2], ['איבופרופן', 2], ['פרובנציד', 2]], st = { b: 98, d: 2 }; let A = 2, Z = 5;
  const op = s => D.map((d, i) => `<option value="${i}" ${i === s ? 'selected' : ''}>${d[0]}</option>`).join('');
  root.innerHTML = `<div class="alb"><label>תרופה א׳<select id="alba">${op(A)}</select></label><svg viewBox="0 0 420 230" role="img" aria-label="אלבומין ושני אתרי הקישור"></svg><label>תרופה ב׳<select id="albb">${op(Z)}</select></label></div><p class="say" aria-live="polite"></p><div class="ctl two">${slider({ l: 'קישור לפני', k: 'b', min: 20, max: 99, step: 1, v: 98 })}${slider({ l: 'נדחק (נקודות אחוז)', k: 'd', min: 0, max: 10, step: 1, v: 2 })}</div>${read([['f', 'החלק החופשי'], ['x', 'שינוי בחלק הפעיל']])}`;
  const svg = $(root, 'svg'), dr = () => { const a = D[A][1], b = D[Z][1], cl = a === b && A !== Z, pos = { 1: [128, 104], 2: [292, 120] }; const dot = (p, c, out, t) => `<g transform="translate(${p[0] + out[0]} ${p[1] + out[1]})"><circle r="25" fill="${c}"/><circle cx="-8" cy="-9" r="6" fill="#ffffff90"/><text y="6" text-anchor="middle" class="cb" font-size="17" fill="${c === '#ffc21a' ? INK : '#fff'}">${t}</text></g>`;
    svg.innerHTML = `<path d="M60 120C40 60 100 30 160 46c40-34 110-26 140 6 60-6 96 50 62 98 6 46-60 70-104 48-46 24-104 20-128-12-46 6-76-30-70-66z" fill="${ch.d}"/><path d="M84 96c4-30 40-44 76-34 36-22 88-18 116 6" fill="none" stroke="#ffffff38" stroke-width="10" stroke-linecap="round"/>${[1, 2].map(s => `<circle cx="${pos[s][0]}" cy="${pos[s][1]}" r="33" fill="${ch.c}"/><text x="${pos[s][0]}" y="${pos[s][1] + 58}" text-anchor="middle" class="cb" fill="#fff" font-size="16">אתר ${s === 1 ? 'I' : 'II'}</text>`).join('')}<text x="210" y="196" text-anchor="middle" fill="#ffffffb0" font-size="15">אלבומין</text>${dot(pos[a], '#ff4f3d', cl ? [-4, -2] : [0, 0], 'א')}${A !== Z ? dot(pos[b], '#ffc21a', cl ? [30, -58] : [0, 0], 'ב') : ''}`;
    const f0 = 100 - st.b, f1 = f0 + st.d; rd(root, { f: `${f0}% → ${f1}%`, x: '×' + fmt(f1 / f0, 2) }); say(root, A === Z ? 'בחרו שתי תרופות שונות.' : cl ? `<strong>תחרות.</strong> שתיהן על אתר ${a === 1 ? 'I' : 'II'}. אחת נדחקת והחלק החופשי שלה עולה.` : `<strong>אין תחרות.</strong> ${D[A][0]} על אתר ${a === 1 ? 'I' : 'II'}, ${D[Z][0]} על אתר ${b === 1 ? 'I' : 'II'}.`); };
  root.addEventListener('change', e => { if (e.target.id === 'alba') A = +e.target.value; if (e.target.id === 'albb') Z = +e.target.value; dr(); }); wire(root, st, { b: v => v + '%', d: v => v }, dr).go();
};

// ---------- 5. extraction ----------
SIM.ext = (root, ch) => {
  const D = [['דיאזפם', 'h', .03], ['אספירין', 'h', .5], ['לידוקאין', 'h', .75], ['דיגוקסין', 'k', .15], ['רניטידין', 'k', .5], ['פניצילין', 'k', .8]], st = { e: 50 }; let org = 'h', n = [0, 0], B = [], ac = 0;
  root.innerHTML = `<div class="chips">${D.map((d, i) => `<button data-i="${i}">${d[0]}</button>`).join('')}</div><canvas aria-label="מולקולות עוברות דרך איבר פינוי"></canvas><div class="ctl">${slider({ l: 'יחס מיצוי E', k: 'e', min: 2, max: 98, step: 1, v: 50 })}</div><p class="say" aria-live="polite"></p>`;
  stage($(root, 'canvas'), w => w < 560 ? 220 : 250, (g, W, H, dt) => { const s = Math.min(1, W / 700), cx = W / 2, cy = H * .42, Y = cy; g.strokeStyle = '#ffffff80'; g.lineWidth = 46 * s + 10; g.lineCap = 'butt'; g.beginPath(); g.moveTo(0, Y); g.lineTo(W, Y); g.stroke(); g.lineWidth = 26; g.beginPath(); g.moveTo(cx, Y); g.lineTo(cx, H); g.stroke();
    g.save(); g.translate(cx, cy); g.scale(s * 1.05 + .1, s * 1.05 + .1); g.fillStyle = ch.d; g.beginPath(); if (org === 'h') { g.moveTo(-110, -36); g.bezierCurveTo(-70, -92, 70, -84, 118, -46); g.bezierCurveTo(140, -20, 90, 22, 34, 40); g.bezierCurveTo(-10, 56, -54, 80, -96, 58); g.bezierCurveTo(-132, 34, -130, -8, -110, -36); } else { g.moveTo(10, -78); g.bezierCurveTo(74, -92, 92, 70, 14, 78); g.bezierCurveTo(-34, 78, -44, 38, -14, 18); g.bezierCurveTo(-2, 8, -2, -8, -14, -18); g.bezierCurveTo(-44, -42, -30, -78, 10, -78); } g.fill(); g.restore(); txt(g, org === 'h' ? 'כבד' : 'כליה', cx + (org === 'h' ? 0 : 22 * s), cy - 28 * s, 16, '#fff');
    ac += dt * 9; while (ac > 1) { ac--; B.push({ x: -10, y: (Math.random() - .5) * 34 * s, cut: Math.random() * 100 < st.e, d: 0, v: 105 + Math.random() * 30 }); }
    B = B.filter(b => { if (b.cut && b.x >= cx + (b.y * .3)) { b.d += dt * 110; if (cy + b.d > H + 8) { n[0]++; return false; } bead(g, cx + b.y * .25, cy + b.d, 6.5, '#8d8392'); return true; } b.x += b.v * dt * (W / 700 + .3); if (b.x > W + 8) { n[1]++; return false; } bead(g, b.x, Y + b.y, 6.5, '#ff4f3d'); return true; }); txt(g, 'דם נכנס', 12, 16, 13, INK, 'left'); txt(g, 'דם יוצא', W - 12, 16, 13, INK, 'right'); txt(g, 'הוצא מהדם', cx + 24, H - 16, 13, INK, 'left'); });
  const w = wire(root, st, { e: v => v + '%' }, () => { const e = st.e; say(root, `<strong>יחס מיצוי ${e < 30 ? 'נמוך' : e <= 70 ? 'בינוני' : 'גבוה'}.</strong> מתוך 100 מולקולות שנכנסות, ${100 - e} יוצאות בצד השני וממשיכות להסתובב.`); });
  root.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const d = D[+b.dataset.i]; org = d[1]; root.querySelectorAll('.chips button').forEach(q => q.setAttribute('aria-pressed', q === b)); w.set({ e: Math.round(d[2] * 100) }); }); w.go();
};

// ---------- 6. decay ----------
SIM.decay = (root, ch) => {
  const st = { cl: 5, v: 40, sc: 'lin' }, D = 400; let t = 0, run = false;
  root.innerHTML = `<div class="split"><canvas aria-label="מולקולות מתפנות מהגוף"></canvas><div class="plot"></div></div><div class="ctl">${seg('sc', [['lin', 'סקאלה רגילה'], ['log', 'סקאלה לוגריתמית']], 'lin')}<button class="go" data-go>להריץ</button>${slider({ l: 'פינוי CL', k: 'cl', min: 1, max: 20, step: .5, v: 5 })}${slider({ l: 'נפח V', k: 'v', min: 5, max: 120, step: 1, v: 40 })}</div>${read([['t', 'שעות'], ['c', 'ריכוז'], ['h', 'זמן מחצית חיים'], ['r', 'מ״ג יוצאים בשעה']])}<p class="say" aria-live="polite"></p>`;
  const N = 200, U = Array.from({ length: N }, (_, i) => ({ u: (i + .5) / N, x: Math.random(), y: Math.random(), a: Math.random() * 7, f: 0 })).sort(() => Math.random() - .5), el = $(root, '.plot'), k = () => st.cl / st.v, th = () => .693 / k();
  const dr = () => { const K = k(), C0 = D / st.v, mx = 24; chart(el, { h: 260, x: [0, mx], y: st.sc === 'log' ? [C0 / 100, C0] : [0, C0 * 1.05], logy: st.sc === 'log', noy: st.sc === 'log', xl: 'שעות', yl: st.sc === 'log' ? 'ריכוז (לוגריתמי)' : 'ריכוז, mg/L', s: [{ f: x => C0 * Math.exp(-K * x), c: '#23112b33', w: 2 }, { f: x => C0 * Math.exp(-K * x), c: ch.d, to: t + .001, w: 4 }], m: [{ x: Math.min(t, mx), y: Math.max(C0 * Math.exp(-K * t), st.sc === 'log' ? C0 / 100 : 0), c: '#ff4f3d', r: 7 }], v: [1, 2, 3, 4].filter(n => n * th() < mx).map(n => ({ x: n * th(), y: C0 * .5 ** n, c: '#23112b66' })), aria: 'ריכוז מול זמן' }); const c = C0 * Math.exp(-K * t); rd(root, { t: fmt(t, 1), c: fmt(c) + ' mg/L', h: fmt(th(), 1) + ' hr', r: fmt(c * st.cl) }); };
  const api = stage($(root, 'canvas'), w => 260, (g, W, H, dt) => { if (run) { t += dt * Math.max(2.4, 24 / 9); if (t >= 24) { t = 24; run = false; btn(); say(root, `אחרי 24 שעות נשארו ${fmt(100 * Math.exp(-k() * 24), 1)}%. שימו לב שמספר המ״ג לשעה ירד כל הזמן, אבל האחוז בשעה נשאר ${fmt((1 - Math.exp(-k())) * 100, 0)}%.`); } dr(); }
    const s = Math.exp(-k() * t), q = Math.min(W, H) - 16, ww = Math.min(W - 16, q * 1.5), x0 = (W - ww) / 2; rr(g, x0, 8, ww, H - 16, (H - 16) / 2); g.fillStyle = '#ffffffb0'; g.fill(); const r = (H - 16) / 2; U.forEach(b => { const gone = b.u > s; b.f = gone ? Math.min(1, b.f + dt * 1.6) : 0; if (b.f >= 1 && gone) return; b.a += dt; const a = b.x * 6.283, R = Math.sqrt(b.y) * .9; let x = W / 2 + Math.cos(a) * R * (ww / 2 - 8) + Math.cos(b.a) * 4, y = H / 2 + Math.sin(a) * R * (r - 8) * (Math.abs(Math.cos(a)) > .7 ? .72 : 1) + Math.sin(b.a) * 4; bead(g, x, y + b.f * 60, 6, gone ? '#8d8392' : '#ff4f3d', 1 - b.f); }); big(g, Math.round(s * 100) + '%', W / 2, H / 2 + 3, 74, INK); });
  const btn = () => $(root, '[data-go]').textContent = run ? 'לעצור' : t >= 24 || !t ? 'להריץ' : 'להמשיך'; $(root, '[data-go]').onclick = () => { if (t >= 24) { t = 0; U.forEach(b => b.f = 0); } run = !run; if (run && still) { t = 24; run = false; } btn(); dr(); api.one(); };
  wire(root, st, { cl: v => v + ' L/hr', v: v => v + ' L' }, why => { if (why !== 'sc') { t = 0; run = false; U.forEach(b => b.f = 0); btn(); } if (why === 'v') say(root, 'נפח גדול יותר: ריכוז התחלתי נמוך וזמן מחצית חיים ארוך.'); if (why === 'cl') say(root, 'פינוי גדול יותר: זמן מחצית חיים קצר. נקודת ההתחלה לא זזה.'); if (why === 'sc') say(root, st.sc === 'log' ? 'קו ישר. השיפוע שלו הוא מינוס k.' : 'עקומה: בהתחלה מהר, אחר כך לאט.'); dr(); api.one(); }).go(); sized(el, dr); root._seek = x => { t = x; dr(); api.one(); };
};

// ---------- triad ----------
SIM.triad = (root, ch) => {
  const rows = [['CL', 'קטן פי 2', ['=', '×2', '×2']], ['D', 'גדל פי 3', ['×3', '=', '×3']], ['V', 'גדל פי 3', ['÷3', '×3', '=']]], cols = ['C₀', 't½', 'AUC'], O = ['?', '=', '×2', '×3', '÷2', '÷3'], lab = { '?': '?', '=': 'ללא שינוי' }, s = rows.map(() => [0, 0, 0]); let ok = false;
  root.innerHTML = `<div class="tri"></div><div class="ctl"><button class="go" data-go>לבדוק</button><button class="alt" data-sh>להראות תשובות</button></div><p class="say" aria-live="polite"></p>`;
  const dr = () => $(root, '.tri').innerHTML = `<table><thead><tr><th></th>${cols.map(c => `<th><bdi dir="ltr">${c}</bdi></th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr><th><bdi>${r[0]}</bdi><small>${r[1]}</small></th>${r[2].map((a, j) => `<td><button data-c="${i},${j}" class="${ok ? (O[s[i][j]] === a ? 'y' : 'x') : ''}" aria-label="${r[0]} ${r[1]}, ${cols[j]}"><bdi dir="ltr">${lab[O[s[i][j]]] || O[s[i][j]]}</bdi></button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  root.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return; const [i, j] = b.dataset.c.split(',').map(Number); s[i][j] = s[i][j] % 5 + 1; ok = false; dr(); $(root, `[data-c="${i},${j}"]`).focus(); });
  $(root, '[data-go]').onclick = () => { ok = true; dr(); const n = rows.flatMap((r, i) => r[2].filter((a, j) => O[s[i][j]] === a)).length; say(root, n === 9 ? 'הכול נכון. C₀ תלוי ב־D וב־V, זמן מחצית החיים ב־V וב־CL, ו־AUC ב־D וב־CL.' : `${n} מתוך 9. רמז: <bdi dir="ltr">C₀ = D/V</bdi>, <bdi dir="ltr">t½ = ln2/k</bdi> עם <bdi dir="ltr">CL = k·V</bdi>, <bdi dir="ltr">AUC = F·D/CL</bdi>. בכל נוסחה חסר מדד אחד, ושם אין שינוי.`); };
  $(root, '[data-sh]').onclick = () => { rows.forEach((r, i) => r[2].forEach((a, j) => s[i][j] = O.indexOf(a))); ok = true; dr(); say(root, 'C₀ לא מכיר את CL. זמן מחצית החיים לא מכיר את D. AUC לא מכיר את V.'); }; dr();
};

// ---------- 7. infusion ----------
SIM.inf = (root, ch) => {
  const st = { k0: 9, ld: 0, cl: 114, stop: 12 }, V = 198;
  root.innerHTML = `<div class="plot"></div><div class="ctl two">${slider({ l: 'קצב הזלפה', k: 'k0', min: 0, max: 24, step: .5, v: 9 })}${slider({ l: 'מנת העמסה', k: 'ld', min: 0, max: 40, step: 1, v: 0 })}${slider({ l: 'פינוי המטופל', k: 'cl', min: 30, max: 200, step: 2, v: 114 })}${slider({ l: 'עצירה אחרי', k: 'stop', min: 1, max: 12, step: .5, v: 12 })}</div>${read([['cs', 'ריכוז במצב יציב'], ['tw', 'כניסה לחלון'], ['ts', 'זמן למצב יציב']])}<p class="say" aria-live="polite"></p>`;
  const el = $(root, '.plot'), dr = () => { const k = st.cl / V, cs = st.k0 / st.cl * 1000, c0 = st.ld / V * 1000, up = t => cs * (1 - Math.exp(-k * t)) + c0 * Math.exp(-k * t), f = t => t <= st.stop ? up(t) : up(st.stop) * Math.exp(-k * (t - st.stop)); let tw = null, over = 0; for (let t = 0; t <= 12; t += .02) { const c = f(t); if (tw === null && c >= 40) tw = t; if (c > 120.5) over = 1; } const ts = 4 * .693 / k;
    chart(el, { x: [0, 12], y: [0, Math.max(200, Math.min(400, cs * 1.1))], xl: 'שעות', yl: 'ריכוז, ng/mL', band: [40, 120], bandl: 'חלון טיפולי', s: [...(st.ld ? [{ f: t => c0 * Math.exp(-k * t), c: '#d6301f', w: 2, d: '4 5' }] : []), { f: t => cs * (1 - Math.exp(-k * t)), c: '#2f7fe0', w: 2, d: '4 5', to: st.stop }, { f, c: INK, w: 4 }], v: [...(ts < 12 ? [{ x: ts, c: '#23112b77', l: '4 × t½' }] : []), ...(st.stop < 12 ? [{ x: st.stop, c: '#d6301f' }] : [])], aria: 'ריכוז מידזולם בהזלפה' }); rd(root, { cs: fmt(cs, 0) + ' ng/mL', tw: tw === null ? 'לא נכנס' : tw < .03 ? 'מיד' : fmt(tw, 1) + ' hr', ts: fmt(ts, 1) + ' hr' });
    say(root, over ? 'חרגתם מעל החלון. סכנת רעילות.' : tw === null ? 'לא מגיעים לחלון בכלל. צריך קצב גבוה יותר.' : tw > .5 ? `נכנסים לחלון רק אחרי ${fmt(tw, 1)} שעות. למטופל מפרכס זה מאוחר מדי. הוסיפו העמסה.` : cs < 40 ? 'נכנסים מיד, אבל הקצב נמוך מכדי להישאר.' : Math.abs(cs - c0) < 12 ? 'מושלם: העמסה מביאה ליעד, וההזלפה שומרת עליו. קו ישר.' : 'בתוך החלון. כוונו את ההעמסה כך שהעקומה תהיה ישרה.'); };
  wire(root, st, { k0: v => v + ' mg/hr', ld: v => v + ' mg', cl: v => v + ' L/hr', stop: v => v >= 12 ? 'ללא' : v + ' hr' }, dr).go(); sized(el, dr);
};

// ---------- 8. oral ----------
SIM.oral = (root, ch) => {
  const st = { ka: 1.1, F: 90 }, D = 200, V = 9, k = .35, bat = (t, ka, F) => { ka = Math.abs(ka - k) < .01 ? k + .01 : ka; return F * D * ka / (V * (ka - k)) * (Math.exp(-k * t) - Math.exp(-ka * t)); };
  root.innerHTML = `<div class="plot"></div><div class="ctl">${slider({ l: 'קצב ספיגה', k: 'ka', min: .4, max: 6, step: .1, v: 1.1 })}${slider({ l: 'זמינות F', k: 'F', min: 20, max: 100, step: 1, v: 90 })}</div>${read([['c', 'שיא Cmax'], ['t', 'זמן השיא'], ['a', 'AUC']])}<p class="say" aria-live="polite"></p>`;
  const el = $(root, '.plot'), dr = why => { const F = st.F / 100, tm = Math.log(st.ka / k) / (st.ka - k), cm = bat(tm, st.ka, F); chart(el, { x: [0, 12], y: [0, 24], xl: 'שעות', yl: 'ריכוז, mg/L', s: [{ f: t => bat(t, 1.1, .9), c: '#23112b55', w: 2, d: '5 5' }, { f: t => bat(t, st.ka, F), c: ch.d, fill: ch.c + '66', w: 4 }], m: [{ x: tm, y: cm, c: '#ff4f3d', r: 7 }], v: [{ x: tm, y: cm }], aria: 'ריכוז אחרי מתן פומי' }); rd(root, { c: fmt(cm, 1) + ' mg/L', t: fmt(tm, 1) + ' hr', a: fmt(F * D / (V * k), 0) }); say(root, why === 'F' ? 'הזמינות משנה את גובה כל העקומה ואת השטח. זמן השיא נשאר.' : why === 'ka' ? 'קצב הספיגה מזיז את השיא. השטח, AUC, לא השתנה בכלל.' : 'הקו המקווקו הוא התכשיר הרגיל, להשוואה.'); };
  wire(root, st, { ka: v => fmt(v, 1) + ' /hr', F: v => v + '%' }, dr).go(); sized(el, () => dr());
};

// ---------- 9. multiple dosing ----------
SIM.multi = (root, ch) => {
  const st = { dm: 250, tau: 8, ld: 'no', miss: 'no' }, V = 9.8, k = .057, F = .9;
  root.innerHTML = `<div class="plot"></div><div class="ctl">${slider({ l: 'מנה Dm', k: 'dm', min: 50, max: 1000, step: 50, v: 250 })}<div class="lb">מרווח</div>${seg('tau', [['6', '6 שעות'], ['8', '8 שעות'], ['12', '12 שעות'], ['24', '24 שעות']], '8')}<div class="lb">התחלה</div>${seg('ld', [['no', 'בלי העמסה'], ['yes', 'עם העמסה']], 'no')}<div class="lb">היענות</div>${seg('miss', [['no', 'לוקח הכול'], ['yes', 'מדלג על מנה']], 'no')}</div>${read([['av', 'ממוצע במצב יציב'], ['mm', 'שפל עד שיא'], ['dd', 'מ״ג ביממה']])}<p class="say" aria-live="polite"></p>`;
  const el = $(root, '.plot'), dr = () => { const T = +st.tau, X = 144, pts = [], r = Math.exp(-k * T), LD = st.dm / (1 - r), mi = st.miss === 'yes' ? Math.ceil(96 / T) : -1; let A = 0, lo = 1e9; for (let i = 0; i * T < X; i++) { if (i !== mi) A += F * (i === 0 && st.ld === 'yes' ? LD : st.dm); for (let q = 0; q <= 12; q++) { const c = A / V * Math.exp(-k * T * q / 12); pts.push([i * T + T * q / 12, c]); if (i * T > 80) lo = Math.min(lo, c); } A *= r; }
    const mx = F * st.dm / V / (1 - r), mn = mx * r, av = F * st.dm / (V * k * T); chart(el, { x: [0, X], xt: [0, 24, 48, 72, 96, 120, 144], y: [0, Math.max(140, Math.min(320, mx * 1.1))], xl: 'שעות', yl: 'ריכוז, µg/mL', band: [20, 100], bandl: 'חלון טיפולי', s: [{ f: () => av, c: '#2f7fe0', w: 2, d: '5 5' }, { pts, c: INK, w: 3 }], v: [{ x: 4 * .693 / k, c: '#23112b77', l: '4 × t½' }], aria: 'ריכוז חומצה ולפרואית במתן חוזר' }); rd(root, { av: fmt(av, 0), mm: `${fmt(mn, 0)}–${fmt(mx, 0)}`, dd: fmt(st.dm * 24 / T, 0) });
    say(root, mx > 100 ? 'השיא חוצה את הגבול העליון.' : mn < 20 ? 'השפל יורד מתחת לסף. המטופל לא מוגן.' : st.miss === 'yes' ? (lo < 20 ? `דילוג אחד הוריד את הריכוז ל־${fmt(lo, 0)}. מתחת לסף, סכנת פרכוס.` : `דילוג אחד הוריד ל־${fmt(lo, 0)}, ועדיין בתוך החלון. משטר סלחני.`) : st.ld === 'yes' ? `העמסה של ${fmt(LD, 0)} מ״ג הביאה מיד למצב יציב.` : 'כל התנודה בתוך החלון. עכשיו נסו 750 מ״ג כל 24 שעות: אותו ממוצע, תנודה אחרת.'); };
  wire(root, st, { dm: v => v + ' mg' }, dr).go(); sized(el, dr);
};

// ---------- 10. patients ----------
SIM.pts = (root, ch) => {
  let P = [], tdm = false; const st = { d: 350 };
  root.innerHTML = `<div class="plot"></div><div class="ctl">${slider({ l: 'מנה זהה לכולם', k: 'd', min: 100, max: 700, step: 25, v: 350 })}<button class="go" data-go>להפעיל TDM</button><button class="alt" data-n>30 מטופלים חדשים</button></div>${read([['in', 'בתוך החלון'], ['lo', 'נמוך מדי'], ['hi', 'רעיל']])}<p class="say" aria-live="polite"></p>`;
  const mk = () => { P = Array.from({ length: 30 }, () => { const g = Math.sqrt(-2 * Math.log(Math.random() || .5)) * Math.cos(6.283 * Math.random()); return { cl: Math.exp(g * .42), c: 0 }; }); tdm = false; };
  const el = $(root, '.plot'), dr = () => { P.forEach(p => { const c = st.d / 23 / p.cl; p.c = tdm ? 15 + (c - 15) * .12 : c; }); const cl = v => v < 10 ? '#2f7fe0' : v > 20 ? '#d6301f' : '#0f8f7a'; chart(el, { x: [0, 31], y: [0, 50], nox: 1, xl: '30 מטופלים', yl: 'ריכוז, µg/mL', band: [10, 20], bandl: 'חלון 10–20', m: P.map((p, i) => ({ x: i + 1, y: Math.min(49, p.c), c: cl(p.c), r: 6 })), aria: 'ריכוז אצל 30 מטופלים' }); const lo = P.filter(p => p.c < 10).length, hi = P.filter(p => p.c > 20).length; rd(root, { in: 30 - lo - hi, lo, hi }); $(root, '[data-go]').textContent = tdm ? 'לבטל TDM' : 'להפעיל TDM'; say(root, tdm ? 'לכל מטופל נמדד שפל והמנה הותאמה. עכשיו המנות שונות והריכוזים דומים.' : 'אותה מנה בדיוק. ההבדלים הם רק ביכולת הפינוי. שום מנה אחידה לא תכניס את כולם לחלון.'); };
  mk(); $(root, '[data-go]').onclick = () => { tdm = !tdm; dr(); }; $(root, '[data-n]').onclick = () => { mk(); dr(); }; wire(root, st, { d: v => v + ' mg' }, () => { tdm = false; dr(); }).go(); sized(el, dr);
};

// ---------- static figures ----------
export const FIG = {
  xy: [{ e: 3, m: 98, n: 'X' }, { e: 60, m: 98, n: 'Y' }], half: [{ e: 5, m: 96, n: 'X' }, { e: 40, m: 46, n: 'Y' }], mid: [{ e: 36, m: 88, n: 'midazolam' }, { e: 330, m: 86, n: 'diazepam' }],
  non: [{ e: 20, m: 98, n: 'אגוניסט לבד' }, { e: 20, m: 45, n: 'עם אנטגוניסט' }], 'dr-pot': [{ e: 4, m: 97, n: 'A' }, { e: 60, m: 97, n: 'B' }], 'dr-emax': [{ e: 40, m: 98, n: 'A' }, { e: 3, m: 58, n: 'B' }],
  dr4: [{ e: 2, m: 99, n: 'A' }, { e: 15, m: 94, n: 'B' }, { e: 150, m: 88, n: 'C', lx: 330, ly: 66 }, { e: 9, m: 44, n: 'D', lx: 5000, ly: 35 }], comp: [{ e: 5, m: 98, n: 'A לבד' }, { e: 90, m: 98, n: 'A + B' }]
};
export function figure(el, id) {
  const col = ['#d6301f', '#2f7fe0', '#0f8f7a', '#8a3b00'];
  const dr = () => { if (FIG[id]) { const S = FIG[id]; return chart(el, { h: 230, x: [.1, 10000], y: [0, 112], logx: 1, nox: 1, xl: 'ריכוז (לוגריתמי)', yl: '% אפקט מרבי', s: S.map((q, i) => ({ f: c => hill(c, q.e, q.m, 1.3), c: col[i] })), v: id === 'xy' ? S.map((q, i) => ({ x: q.e, y: 49, c: col[i] })) : [], t: S.map((q, i) => ({ x: q.e, y: q.m / 2, t: q.n, c: col[i], a: i === 0 || id === 'dr4' && i === 3 ? (id === 'non' ? 'end' : 'end') : 'start', dy: id === 'non' ? (i ? 4 : -6) : 4 })).map((t, i) => ({ ...t, x: S[i].lx || (t.a === 'end' ? t.x * .72 : t.x * 1.4), y: S[i].ly || t.y })) }); }
    if (id === 'one') return chart(el, { h: 220, x: [0, 10], y: [.1, 10], logy: 1, nox: 1, noy: 1, xl: 'זמן', yl: 'ריכוז (לוגריתמי)', s: [{ f: t => 8 * Math.exp(-.3 * t), c: col[0] }, { f: t => 4 * Math.exp(-.3 * t), c: col[1], d: '6 5' }], t: [{ x: 6, y: 8 * Math.exp(-1.8), t: 'פלזמה', c: col[0], dy: -14 }, { x: 4, y: 4 * Math.exp(-1.2), t: 'רקמה', c: col[1], dy: 24, a: 'end' }] });
    const b = (t, ka, ke, D = 10) => D * ka / (ka - ke) * (Math.exp(-ke * t) - Math.exp(-ka * t));
    if (id === 'ct-ab') return chart(el, { h: 220, x: [0, 14], y: [0, 8], noy: 1, xl: 'שעות', yl: 'ריכוז בפלזמה', s: [{ f: t => b(t, 1.6, .25), c: col[0] }, { f: t => b(t, .42, .25), c: col[1] }], t: [{ x: 1.4, y: 7.1, t: 'A', c: col[0], dy: -4 }, { x: 5.2, y: 4.4, t: 'B', c: col[1], a: 'start' }] });
    if (id === 'ct-ivpo') { const tm = Math.log(3) / .6; return chart(el, { h: 220, x: [0, 12], y: [0, 11], noy: 1, xl: 'שעות', yl: 'ריכוז', s: [{ f: t => 10 * Math.exp(-.3 * t), c: col[1] }, { f: t => b(t, .9, .3), c: col[0] }], v: [{ x: tm, y: b(tm, .9, .3), l: '' }], m: [{ x: tm, y: b(tm, .9, .3), c: INK }], t: [{ x: .5, y: 10, t: 'IV', c: col[1], a: 'start' }, { x: 5, y: 4, t: 'PO', c: col[0], a: 'start', dy: -6 }] }); } };
  dr(); sized(el, dr);
}
export function figTwo(el) {
  el.innerHTML = '<div><h4>חד־מדורי</h4><div class="plot"></div></div><div><h4>דו־מדורי</h4><div class="plot"></div></div>'; const [a, b] = el.querySelectorAll('.plot');
  const o = { h: 220, x: [0, 10], y: [.1, 12], logy: 1, nox: 1, noy: 1, xl: 'זמן', yl: 'ריכוז (לוגריתמי)' }, p2 = t => 8 * Math.exp(-1.6 * t) + 2 * Math.exp(-.22 * t), q2 = t => 2.6 * (Math.exp(-.22 * t) - Math.exp(-1.6 * t));
  const dr = () => { chart(a, { ...o, s: [{ f: t => 10 * Math.exp(-.38 * t), c: '#d6301f' }, { f: t => 4 * Math.exp(-.38 * t), c: '#2f7fe0' }], t: [{ x: 4, y: 10 * Math.exp(-1.52), t: 'פלזמה', c: '#d6301f', a: 'start', dy: -8 }, { x: 3, y: 4 * Math.exp(-1.14), t: 'רקמה', c: '#2f7fe0', a: 'end', dy: 18 }] }); chart(b, { ...o, s: [{ f: p2, c: '#d6301f' }, { f: q2, c: '#2f7fe0', from: .03 }], t: [{ x: .9, y: p2(.7), t: 'פלזמה', c: '#d6301f', a: 'start', dy: -4 }, { x: 3.2, y: q2(3), t: 'רקמה', c: '#2f7fe0', a: 'start', dy: 24 }] }); }; dr(); sized(el, dr);
}
