// The 3D capsule. o = how far it is open (0..1). Beads are the molecules followed through the course.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function capsule(host, colors, still) {
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(2, devicePixelRatio)); ren.toneMapping = T.NeutralToneMapping; ren.toneMappingExposure = .95; host.append(ren.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60); const pm = new T.PMREMGenerator(ren); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .6;
  const key = new T.DirectionalLight('#fff', 2.2); key.position.set(4, 7, 6); sc.add(key);
  const root = new T.Group(), spin = new T.Group(); root.add(spin); sc.add(root);
  const half = (r, len) => { const p = [new T.Vector2(r * 1.0, 0), new T.Vector2(r, len)]; for (let i = 1; i <= 24; i++) { const a = i / 24 * Math.PI / 2; p.push(new T.Vector2(Math.max(.0001, r * Math.cos(a)), len + r * Math.sin(a))); } return new T.LatheGeometry(p, 96); };
  const A = new T.Mesh(half(1.045, 1.25), new T.MeshPhysicalMaterial({ color: '#ff3f2e', roughness: .22, clearcoat: 1, clearcoatRoughness: .06, side: T.DoubleSide }));
  const glass = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .36, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.8, depthWrite: false, side: T.DoubleSide });
  const B = new T.Mesh(half(1, 1.45), glass); B.rotation.z = Math.PI; B.renderOrder = 2;
  const ring = new T.Mesh(new T.TorusGeometry(1.045, .022, 12, 96), A.material); ring.rotation.x = Math.PI / 2; A.add(ring); spin.add(A, B);
  // beads: pack by relaxation, then a loose cloud as the open position
  const N = innerWidth < 700 ? 190 : 300, r = innerWidth < 700 ? .165 : .145, P = [], rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  for (let i = 0; i < N; i++) P.push(new T.Vector3((rnd() - .5) * 1.4, rnd() * 3.6 - 2.1, (rnd() - .5) * 1.4));
  const hold = p => { const y0 = p.y < -1.35 ? -1.35 : p.y > 1.15 ? 1.15 : p.y, dx = p.x, dy = p.y - y0, dz = p.z, d = Math.hypot(dx, dy, dz), m = .985 - r; if (d > m) { const k = m / d; p.set(dx * k, y0 + dy * k, dz * k); } };
  for (let it = 0; it < 70; it++) { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < 4 * r * r && d2 > 1e-6) { const d = Math.sqrt(d2), k = (2 * r - d) / d * .5; a.x += dx * k; a.y += dy * k; a.z += dz * k; b.x -= dx * k; b.y -= dy * k; b.z -= dz * k; } } P.forEach(hold); }
  const Q = P.map(p => { const a = rnd() * 6.283, h = (rnd() - .5) * 2, q = 1.2 + rnd() * 3.4; return new T.Vector3(p.x * .6 + Math.cos(a) * q * .95, p.y * .8 + h * 2.4, p.z * .6 + Math.sin(a) * q * .55); });
  const W = P.map(() => [rnd() * 6.283, .3 + rnd() * .7, rnd() * .35]);
  const im = new T.InstancedMesh(new T.SphereGeometry(r, 24, 16), new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: .8, clearcoatRoughness: .15 }), N), C = new T.Color(); P.forEach((_, i) => im.setColorAt(i, C.set(colors[i % colors.length]))); spin.add(im); im.frustumCulled = false;
  let open = .0, goal = still ? .45 : .42, mx = 0, my = 0, rx = 0, ry = 0, drag = null, vis = true, last = 0, raf = 0, w = 0; const M = new T.Matrix4(), v = new T.Vector3(), ez = x => x * x * (3 - 2 * x);
  const fit = () => { const W0 = host.clientWidth, H0 = host.clientHeight; if (!W0 || !H0) return; w = W0; ren.setSize(W0, H0, false); cam.aspect = W0 / H0; const nar = cam.aspect < 1; cam.position.set(0, 0, nar ? 18.5 : 13.2); root.position.set(nar ? 0 : -cam.aspect * 1.55, nar ? 1.9 : .1, 0); cam.updateProjectionMatrix(); draw(last); };
  function draw(t) { const s = t / 1000; spin.rotation.set(.22 + rx + Math.sin(s * .5) * .05, ry + s * (still ? 0 : .22), 0); root.rotation.z = .62 + (still ? 0 : Math.sin(s * .4) * .04); root.rotation.y = mx * .25; root.rotation.x = my * .18; const g = open * 2.1; A.position.y = g; B.position.y = -g * .62;
    for (let i = 0; i < N; i++) { const [a, f, d] = W[i], k = ez(Math.max(0, Math.min(1, (open - d * .55) / .62))); v.copy(P[i]); v.y -= open * .6 * (1 - k) * .9; v.lerp(Q[i], k); if (k > 0) { v.x += Math.sin(s * f + a) * .12 * k; v.y += Math.cos(s * f * .8 + a) * .16 * k; } M.makeTranslation(v.x, v.y, v.z); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; ren.render(sc, cam); }
  const loop = t => { raf = 0; if (!vis || !host.isConnected) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; open += (goal - open) * Math.min(1, dt * 2.1); draw(t); raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf && !still && !window.__hold) raf = requestAnimationFrame(loop); };
  const heroSize = new ResizeObserver(fit); heroSize.observe(host); const heroView = new IntersectionObserver(e => { vis = e.at(-1).isIntersecting; if (vis) go(); }); heroView.observe(host);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (drag) { ry += (e.clientX - drag[0]) * .008; rx += (e.clientY - drag[1]) * .004; drag = [e.clientX, e.clientY]; } });
  host.addEventListener('pointerdown', e => drag = [e.clientX, e.clientY]); addEventListener('pointerup', () => drag = null);
  if (still) open = goal; fit(); go();
  return { toggle() { goal = goal > .6 ? 0 : goal < .1 ? .42 : 1; if (still) { open = goal; draw(0); } return goal; }, set(x) { open = goal = x; draw(1200); }, get goal() { return goal; } };
}
