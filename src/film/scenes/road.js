import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createSky, createSun, skyEnv } from '../sky.js';
import { brackets, canvasTexture, disposeAll, lerp, merge, seeded, shot, smooth, tube } from '../kit.js';
import { facade, foliage, hull, place } from '../props.js';

// Traffic at a red light, in metres. We drive on the left, so the queue on the left faces away from
// the lens and shows its rear plates; the other side comes towards us.
const box = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const at = (g, x, y, z, ry = 0, rx = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
const cyl = (r1, r2, h, n = 20) => new THREE.CylinderGeometry(r1, r2, h, n);
const RED = '#a81410', DARK = '#17191b', LAMP = '#f2f4ee', AMBER = '#e08a1c', STEEL = '#aeb4b8';

// Bodies are drawn from the side with the nose at +x, then turned to face away (-z).
const turn = (g) => g.rotateY(Math.PI / 2);

function car({ L = 3.85, H = 1.52, W = 1.7, boot = 0, belt = 0.92 }) {
  const h = L / 2, arch = 0.36, wx = h * 0.64;
  const paint = [hull((s) => {
    s.moveTo(-h + 0.05, 0.3); s.lineTo(-wx - arch, 0.27); s.absarc(-wx, 0.3, arch, Math.PI, 0, true); s.lineTo(wx - arch, 0.27); s.absarc(wx, 0.3, arch, Math.PI, 0, true); s.lineTo(h - 0.06, 0.3);
    s.quadraticCurveTo(h + 0.02, 0.5, h - 0.05, 0.68); s.quadraticCurveTo(h - 0.3, 0.84, h - 0.95, belt); s.lineTo(-h + 0.1 + boot * 0.2, belt + 0.03); s.quadraticCurveTo(-h - 0.02, 0.86, -h, 0.6); s.closePath();
  }, W, { bevel: 0.07, pinch: [0.62, 0.12] }), '#fff'];
  const x0 = -h + 0.12 + boot, x1 = h - 1.0;
  const cabin = (inset, top) => (s) => { s.moveTo(x0 + inset, belt - 0.05); s.quadraticCurveTo(x0 + 0.1 + inset, H - 0.25, x0 + 0.34 + boot * 0.3 + inset, H - top); s.quadraticCurveTo(0, H + 0.06 - top, x1 - 0.78 - inset, H - top); s.quadraticCurveTo(x1 - 0.3, H - 0.24, x1 - inset, belt - 0.05); s.closePath(); };
  const glass = hull(cabin(0.02, 0.05), W - 0.14, { bevel: 0.04, pinch: [belt, 0.32] });
  const roof = hull((s) => { s.moveTo(x0 + 0.26 + boot * 0.3, H - 0.09); s.quadraticCurveTo(0, H + 0.0, x1 - 0.7, H - 0.09); s.lineTo(x1 - 0.78, H - 0.05); s.quadraticCurveTo(0, H + 0.07, x0 + 0.34 + boot * 0.3, H - 0.04); s.closePath(); }, W - 0.42, { bevel: 0.05 });
  const zt = (W - 0.5) / 2, zb = (W - 0.13) / 2, posts = [];
  for (const s of [-1, 1]) { posts.push(tube([[x1 + 0.02, belt - 0.02, zb * s], [x1 - 0.36, (belt + H) / 2 + 0.05, (zb - 0.08) * s], [x1 - 0.8, H - 0.06, zt * s]], 0.045, 10, 6), tube([[0.02, belt, zb * s], [0, H - 0.05, zt * s]], 0.05, 4, 6), tube([[x0 - 0.02, belt, zb * s], [x0 + 0.14, (belt + H) / 2 + 0.05, (zb - 0.08) * s], [x0 + 0.36 + boot * 0.3, H - 0.06, zt * s]], 0.07, 10, 6)); }
  const trim = []; const add = (g, c) => trim.push([g, c]);
  add(at(box(0.12, 0.2, W - 0.1, 0.05), -h - 0.07, 0.36, 0), DARK); add(at(box(0.12, 0.2, W - 0.1, 0.05), h + 0.05, 0.36, 0), DARK); add(at(box(0.05, 0.15, 0.85, 0.02), h + 0.06, 0.56, 0), DARK);
  add(at(box(0.05, 0.2, 0.66, 0.02), -h - 0.075, 0.64, 0), '#24272a'); // recess for the plate
  for (const s of [-1, 1]) { add(at(box(0.16, 0.26, 0.22, 0.05), -h - 0.005, 0.79, s * (W / 2 - 0.17)), RED); add(at(box(0.17, 0.07, 0.2, 0.03), -h - 0.01, 0.7, s * (W / 2 - 0.17)), AMBER); add(at(box(0.26, 0.16, 0.38, 0.05), h - 0.06, 0.67, s * (W / 2 - 0.26)), LAMP); add(at(box(0.16, 0.12, 0.2, 0.05), x1 - 0.12, belt + 0.1, s * (W / 2 + 0.05)), DARK); add(at(box(0.16, 0.03, 0.03, 0.01), -0.5, 0.79, s * (W / 2 - 0.035)), STEEL); add(at(box(0.16, 0.03, 0.03, 0.01), 0.42, 0.79, s * (W / 2 - 0.035)), STEEL); add(at(box(L * 0.5, 0.05, 0.04, 0.01), 0, 0.42, s * (W / 2 - 0.0)), DARK); }
  add(at(box(0.02, 0.02, 0.5, 0.008), x0 + 0.11, belt + 0.16, 0.05, 0, 0.12), DARK); add(at(box(L - 0.6, 0.12, W - 0.3, 0.04), 0, 0.22, 0), '#0c0d0e');
  return { paint: turn(merge([paint, [roof, '#fff'], ...posts.map((p) => [p, '#fff'])])), glass: turn(glass), trim: turn(merge(trim)), wheels: [[-W / 2 + 0.1, 0.31, wx], [W / 2 - 0.1, 0.31, wx], [-W / 2 + 0.1, 0.31, -wx], [W / 2 - 0.1, 0.31, -wx]].map(([x, y, z]) => [x, y, z, 0.31, 0.19]), plate: [0, 0.64, h + 0.1, 0.54, 0.125], size: [W, H, L] };
}

function rickshaw() {
  const t = [], add = (g, c) => t.push([g, c]);
  add(hull((s) => { s.moveTo(-1.25, 0.3); s.lineTo(0.75, 0.3); s.quadraticCurveTo(1.18, 0.36, 1.2, 0.72); s.quadraticCurveTo(1.12, 0.92, 0.86, 1.0); s.lineTo(0.8, 0.62); s.lineTo(0.1, 0.52); s.lineTo(-0.35, 0.56); s.lineTo(-0.42, 0.98); s.lineTo(-1.24, 1.0); s.closePath(); }, 1.26, { bevel: 0.06 }), '#1d6b3a');
  add(hull((s) => { s.moveTo(-1.3, 1.0); s.quadraticCurveTo(-1.34, 1.62, -1.12, 1.72); s.quadraticCurveTo(-0.2, 1.84, 0.62, 1.7); s.lineTo(0.62, 1.62); s.quadraticCurveTo(-0.2, 1.74, -0.52, 1.64); s.lineTo(-0.56, 1.0); s.closePath(); }, 1.3, { bevel: 0.05 }), '#e9b21a');
  add(at(box(0.05, 0.36, 0.72, 0.03), -1.35, 1.36, 0), '#20262a'); add(at(box(0.5, 0.36, 1.05, 0.08), -0.62, 0.72, 0), '#3a2620'); add(at(box(0.14, 0.44, 1.05, 0.06), -0.9, 1.04, 0, 0, 0, 0.15), '#3a2620');
  for (const s of [-1, 1]) { add(tube([[0.98, 0.96, 0.56 * s], [0.82, 1.35, 0.57 * s], [0.6, 1.68, 0.57 * s]], 0.025, 8, 6), DARK); add(at(box(0.06, 0.12, 0.14, 0.02), -1.33, 0.82, 0.5 * s), RED); add(at(box(0.06, 0.06, 0.13, 0.02), -1.33, 0.72, 0.5 * s), AMBER); }
  add(at(box(0.08, 0.1, 1.2, 0.03), -1.35, 0.42, 0), DARK); add(at(cyl(0.11, 0.09, 0.1).rotateZ(Math.PI / 2), 1.2, 0.82, 0), LAMP); add(tube([[0.8, 1.02, -0.3], [0.72, 1.06, 0], [0.8, 1.02, 0.3]], 0.02, 8, 6), DARK);
  // The driver.
  add(at(new THREE.CapsuleGeometry(0.19, 0.36, 4, 12), 0.12, 0.98, 0), '#b9a27a'); add(at(new THREE.SphereGeometry(0.115, 16, 12), 0.18, 1.42, 0), '#6d4630'); add(at(new THREE.SphereGeometry(0.122, 16, 10, 0, 6.3, 0, 1.6), 0.165, 1.445, 0), '#171311');
  for (const s of [-1, 1]) add(tube([[0.14, 1.16, 0.18 * s], [0.38, 1.02, 0.26 * s], [0.74, 1.04, 0.26 * s]], 0.05, 8, 7), '#b9a27a');
  return { trim: turn(merge(t)), wheels: [[-0.55, 0.23, 0.85, 0.23, 0.12], [0.55, 0.23, 0.85, 0.23, 0.12], [0, 0.23, -0.92, 0.23, 0.11]], plate: [0, 0.58, 1.345, 0.36, 0.1], size: [1.35, 1.8, 2.7] };
}

function truck() {
  const t = [], add = (g, c) => t.push([g, c]);
  add(at(box(4.7, 0.18, 2.1, 0.05), -0.9, 0.95, 0), '#3b2a1e');
  for (const s of [-1, 1]) { add(at(box(4.7, 1.3, 0.09, 0.03), -0.9, 1.72, 1.06 * s), '#c9571b'); for (let i = 0; i < 7; i++) add(at(box(0.1, 1.36, 0.06, 0.02), -3.1 + i * 0.73, 1.72, 1.12 * s), i % 2 ? '#1d5f8a' : '#e2b32a'); add(at(box(4.7, 0.12, 0.12, 0.03), -0.9, 2.4, 1.06 * s), '#e2b32a'); }
  add(at(box(1.6, 1.75, 2.15, 0.16), 2.45, 1.66, 0), '#c9571b'); add(at(box(1.62, 0.6, 1.9, 0.1), 2.5, 2.02, 0), '#1b2226'); add(at(box(1.9, 0.22, 2.2, 0.08), 2.35, 2.62, 0), '#e2b32a');
  add(at(box(0.08, 0.5, 1.5, 0.04), 3.28, 1.2, 0), '#22272b'); for (let i = 0; i < 4; i++) add(at(box(0.1, 0.05, 1.4, 0.02), 3.29, 1.04 + i * 0.11, 0), '#d9d4c4'); add(at(box(0.2, 0.3, 2.2, 0.06), 3.3, 0.72, 0), '#e8e2cf'); add(at(box(0.05, 0.62, 1.86, 0.04), 3.27, 2.0, 0), '#141b20'); add(at(box(0.08, 0.2, 1.9, 0.03), 3.3, 2.46, 0), '#1c5f86'); for (const s of [-1, 1]) { add(at(box(0.1, 0.22, 0.3, 0.05), 3.31, 0.98, 0.86 * s), LAMP); add(at(box(0.09, 0.4, 0.22, 0.04), 3.05, 1.9, 1.24 * s), DARK); add(at(box(1.1, 0.12, 0.5, 0.05), 1.95, 0.98, 0.86 * s), '#23272a'); add(at(box(3.4, 0.3, 0.06, 0.02), -0.2, 0.68, 1.0 * s), '#23272a'); }
  const load = seeded(6); for (let i = 0; i < 16; i++) add(at(new THREE.CapsuleGeometry(0.27, 0.55, 3, 10), -2.8 + (i % 6) * 0.72 + load() * 0.1, 2.3 + Math.floor(i / 6) * 0.3, (load() - 0.5) * 1.2, load() * 0.4, Math.PI / 2), ['#cdb68d', '#c1a878', '#d8c49e'][i % 3]);
  add(at(box(0.1, 0.16, 2.1, 0.03), -3.28, 0.62, 0), '#e8e2cf'); for (const s of [-1, 1]) { add(at(box(0.08, 0.16, 0.3, 0.03), -3.3, 0.86, 0.86 * s), RED); add(at(box(0.04, 0.5, 0.5, 0.02), -2.75, 0.42, 0.8 * s), '#141414'); }
  return { trim: turn(merge(t)), wheels: [[-0.88, 0.46, 1.9, 0.46, 0.42], [0.88, 0.46, 1.9, 0.46, 0.42], [-0.9, 0.46, -2.5, 0.46, 0.28], [0.9, 0.46, -2.5, 0.46, 0.28]], plate: [0.62, 0.62, 3.345, 0.44, 0.11], size: [2.3, 2.75, 6.6] };
}

const PAINTED = () => canvasTexture(1024, 620, (g, w, h) => {
  g.fillStyle = '#c4431c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0c13a'; g.lineWidth = 16; g.strokeRect(20, 20, w - 40, h - 40); g.strokeStyle = '#1c5f86'; g.lineWidth = 9; g.strokeRect(42, 42, w - 84, h - 84);
  const flower = (x, y, r, c) => { g.fillStyle = c; for (let i = 0; i < 9; i++) { g.save(); g.translate(x, y); g.rotate(i / 9 * 6.283); g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.2, r * 0.4, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f6d765'; g.beginPath(); g.arc(x, y, r * 0.26, 0, 7); g.fill(); };
  for (const x of [170, w - 170]) { flower(x, 200, 92, '#f5efe0'); flower(x, 440, 74, '#f0c13a'); }
  g.textAlign = 'center'; g.fillStyle = '#f6efdc'; g.font = '800 128px Georgia, serif'; g.fillText('HORN', w / 2, 190); g.fillStyle = '#f0c13a'; g.fillText('OK', w / 2, 330); g.fillStyle = '#f6efdc'; g.font = '800 104px Georgia, serif'; g.fillText('PLEASE', w / 2, 455);
  g.fillStyle = '#1c5f86'; for (let i = 0; i < 17; i++) { g.beginPath(); g.moveTo(66 + i * 54, h - 58); g.lineTo(93 + i * 54, h - 96); g.lineTo(120 + i * 54, h - 58); g.fill(); }
  const r = seeded(2); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(60,40,25,${r() * 0.13})`; g.fillRect(r() * w, h - r() * r() * h, 2 + r() * 24, 1 + r() * 4); }
});

// Motorbike with one rider. shirt and helmet colours differ per bike.
function bike(shirt, helmet) {
  const t = [], add = (g, c) => t.push([g, c]);
  add(at(box(0.62, 0.2, 0.26, 0.09), 0.2, 0.86, 0), '#7a1512'); add(at(box(0.74, 0.1, 0.25, 0.05), -0.42, 0.86, 0), '#141416'); add(at(box(0.36, 0.34, 0.22, 0.06), 0.06, 0.52, 0), '#6d7276'); add(tube([[0.62, 0.32, 0], [0.44, 1.02, 0]], 0.04, 4, 7), STEEL); add(tube([[-0.05, 0.36, 0.14], [-0.5, 0.34, 0.16], [-0.86, 0.42, 0.17]], 0.045, 8, 8), STEEL);
  add(at(box(0.34, 0.1, 0.16, 0.04), -0.84, 0.72, 0), DARK); add(at(box(0.07, 0.09, 0.16, 0.03), -0.96, 0.78, 0), RED); add(at(new THREE.SphereGeometry(0.1, 14, 10), 0.62, 0.92, 0), LAMP); add(tube([[0.4, 1.1, -0.32], [0.5, 1.06, 0], [0.4, 1.1, 0.32]], 0.018, 8, 6), DARK);
  add(at(new THREE.CapsuleGeometry(0.175, 0.36, 5, 14), -0.27, 1.27, 0, 0, 0, -0.16), shirt); add(at(new THREE.SphereGeometry(0.155, 20, 16), -0.16, 1.72, 0), helmet); add(at(box(0.05, 0.1, 0.2, 0.03), -0.02, 1.71, 0), '#0e1113');
  for (const s of [-1, 1]) { add(tube([[-0.24, 1.44, 0.18 * s], [-0.02, 1.2, 0.29 * s], [0.38, 1.12, 0.28 * s]], 0.052, 10, 8), shirt); add(tube([[-0.36, 0.98, 0.1 * s], [0.06, 0.9, 0.2 * s], [-0.02, 0.5, 0.2 * s], [0.06, 0.34, 0.2 * s]], 0.075, 12, 8), '#26303f'); add(at(box(0.25, 0.09, 0.1, 0.03), 0.1, s > 0 ? 0.31 : 0.06, 0.23 * s), '#20201f'); }
  return { trim: turn(merge(t)), wheels: [[0, 0.3, 0.64, 0.3, 0.1], [0, 0.3, -0.66, 0.3, 0.09]], plate: [0, 0.6, 0.99, 0.2, 0.1], size: [0.75, 1.9, 2] };
}

function plateTexture(text, yellow) {
  const draw = (lit) => (g, w, h) => {
    g.fillStyle = yellow ? '#f1c232' : '#f5f4ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#1f4fb3'; g.fillRect(12, 12, 40, h - 24);
    g.font = `700 ${h * 0.68}px "Mona Sans Variable", Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; const step = (w - 76) / text.length;
    [...text].forEach((c, i) => { const x = 62 + step * (i + 0.5); if (i < lit && c !== ' ') { g.fillStyle = '#ffb24d'; g.fillRect(x - step * 0.48, 14, step * 0.96, h - 28); } g.fillStyle = '#111'; g.fillText(c, x, h * 0.54); });
  };
  const tex = canvasTexture(512, 118, draw(0)); let was = 0;
  return { tex, text, light(n) { if (n !== was) { was = n; tex.redraw(draw(n)); } } };
}

export default async function create({ renderer, quality, emit }) {
  const high = quality === 'high', scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 2000), sky = createSky(), sun = createSun({ size: 24, map: high ? 2048 : 1024, at: new THREE.Vector3(-3, 0, -10) });
  scene.environment = skyEnv(renderer, 12.8); scene.environmentIntensity = 0.7; scene.fog = new THREE.Fog('#fff', 30, 230); scene.add(sky.mesh, sun.group);
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o }), rnd = seeded(17);

  // Ground: asphalt with wear, dust at the edges, paint.
  const asphalt = canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#55565a'; g.fillRect(0, 0, w, h); const r = seeded(8);
    for (let i = 0; i < 26000; i++) { const v = r(); g.fillStyle = `rgba(${v > 0.5 ? '190,186,178' : '20,20,24'},${r() * 0.2})`; g.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4); }
    for (const x of [0.2, 0.34, 0.66, 0.8]) { const c = g.createLinearGradient(x * w - 60, 0, x * w + 60, 0); c.addColorStop(0, 'rgba(20,20,22,0)'); c.addColorStop(0.5, 'rgba(24,24,27,.36)'); c.addColorStop(1, 'rgba(20,20,22,0)'); g.fillStyle = c; g.fillRect(x * w - 60, 0, 120, h); }
    g.strokeStyle = 'rgba(18,18,20,.75)'; for (let i = 0; i < 7; i++) { let x = r() * w, y = r() * h; g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 16; k++) { x += (r() - 0.5) * 50; y += r() * 34; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(35,35,38,.55)'; g.fillRect(w * 0.12, h * 0.3, w * 0.2, h * 0.16);
  });
  asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(1, 26);
  for (const x of [-4.6, 5.4]) place(scene, new THREE.PlaneGeometry(7.6, 210).rotateX(-Math.PI / 2), std({ map: asphalt, bumpMap: asphalt, bumpScale: 0.6, roughness: 0.92 }), [x, 0, -85], [0, 0, 0], false);
  const dirt = canvasTexture(512, 512, (g, w, h) => { g.fillStyle = '#a58c66'; g.fillRect(0, 0, w, h); const r = seeded(4); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > 0.6 ? '222,200,160' : r() > 0.4 ? '96,112,54' : '84,64,42'},${r() * 0.34})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 6, 0, 7); g.fill(); } });
  dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping; dirt.repeat.set(30, 30); place(scene, new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), std({ map: dirt, roughness: 1 }), [0, -0.04, -120], [0, 0, 0], false);
  const paint = []; const mark = (w, l, x, z, c = '#e9e6dc') => paint.push([new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2).translate(x, 0.012, z), c]);
  for (let z = 14; z > -150; z -= 9) if (z > -29 || z < -44) { mark(0.13, 3.4, -4.6, z); mark(0.13, 3.4, 5.4, z); }
  mark(0.13, 200, -8.2, -85, '#d8d2bd'); mark(0.13, 200, 9.0, -85, '#d8d2bd'); mark(7.2, 0.45, -4.6, -30); for (let i = 0; i < 9; i++) { mark(0.45, 3.2, -7.9 + i * 0.83, -34); mark(0.45, 3.2, 2.1 + i * 0.83, -34); }
  place(scene, merge(paint), std({ vertexColors: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 }), [0, 0, 0], [0, 0, 0], false);

  // Median: kerb in black and yellow, earth, bougainvillea.
  const kerb = []; for (let z = 16, i = 0; z > -150; z -= 1.2, i++) if (z > -29 || z < -39) for (const x of [-0.72, 1.52]) kerb.push([box(0.2, 0.3, 1.18, 0.04).translate(x, 0.13, z), i % 2 ? '#e0ad1f' : '#1d1e20']);
  place(scene, merge(kerb), std({ vertexColors: true, roughness: 0.8 }));
  for (const [z, l] of [[-7, 44], [-96, 112]]) place(scene, new THREE.PlaneGeometry(2.1, l).rotateX(-Math.PI / 2), std({ color: '#6f5638', roughness: 1 }), [0.4, 0.22, z], [0, 0, 0], false);
  const shrub = [], bloom = [], crown = []; for (let z = 12; z > -130; z -= 2.6) if (z > -27 || z < -41) { shrub.push({ at: [0.4 + (rnd() - 0.5) * 0.3, 0.8, z], size: [0.75, 0.62 + rnd() * 0.3, 1.1], n: high ? 26 : 12, card: 0.75 }); bloom.push({ at: [0.4, 1.12, z + rnd()], size: [0.72, 0.5, 1], n: high ? 13 : 6, card: 0.52 }); }
  const trees = []; for (let i = 0; i < 17; i++) { const side = i % 2 ? 1 : -1, x = side > 0 ? 13.5 + rnd() * 5 : -13 - rnd() * 5, z = -4 - i * 7.4 - rnd() * 4, h = 5.2 + rnd() * 3; trees.push([x, z, h]); for (let k = 0; k < 3; k++) crown.push({ at: [x + (rnd() - 0.5) * 2.6, h + k * 0.7, z + (rnd() - 0.5) * 2.6], size: [2.5, 1.7, 2.5], n: high ? 62 : 26, card: 1.7 }); }
  const wood = []; for (const [x, z, h] of trees) wood.push([tube([[x, -0.1, z], [x + 0.2, h * 0.5, z], [x - 0.1, h, z + 0.2]], 0.2, 8, 8), '#5d4a37'], [tube([[x + 0.15, h * 0.45, z], [x + 1, h * 0.8, z + 0.4], [x + 1.3, h + 0.4, z + 0.5]], 0.09, 8, 6), '#5d4a37']);
  place(scene, merge(wood), std({ vertexColors: true, roughness: 1 }));
  const green = [foliage(shrub, { seed: 3 }), foliage(bloom, { seed: 9, colours: ['#c71f6b', '#e0408a', '#b01458', '#ec6aa6'] }), foliage(crown, { seed: 5 })]; green.forEach((f) => scene.add(f.mesh));

  // Roadside: a painted wall, shops with awnings, buildings behind.
  const wall = canvasTexture(2048, 256, (g, w, h) => { g.fillStyle = '#e4d6b6'; g.fillRect(0, 0, w, h); g.fillStyle = '#8d3b22'; g.fillRect(0, h - 70, w, 70); const r = seeded(14); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(80,62,40,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 3 + r() * 60, 4 + r() * 90); } g.fillStyle = '#1d5b86'; g.font = '800 104px Georgia, serif'; g.fillText('DRIVE SLOW', 160, 136); g.fillStyle = '#b5321c'; g.fillText('REACH HOME', 1080, 136); });
  place(scene, new THREE.BoxGeometry(0.25, 2, 34), std({ map: wall }), [-11.3, 1, -14], [0, 0, 0]);
  const shops = [['#c9dbd8', 3], ['#e8c9a0', 5], ['#d7b6a8', 7], ['#e6dfcf', 11], ['#b8cbd6', 13], ['#ead9a6', 19]].map(([c, seed]) => facade({ wall: c, seed, cols: 4, rows: 3 }));
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, d = 8 + rnd() * 6, hh = 6 + rnd() * 8, w = 9 + rnd() * 6; place(scene, new THREE.BoxGeometry(w, hh, d), std({ map: shops[i % 6] }), [s * (23 + rnd() * 12) + (s > 0 ? 2 : -2), hh / 2, -6 - i * 9.5], [0, 0, 0], i < 6); }
  const awn = []; for (let i = 0; i < 7; i++) awn.push([box(2.2, 0.07, 4.2, 0.02).rotateZ(-0.22).translate(15.6, 2.7, -8 - i * 8.6), ['#a8321d', '#1e6a86', '#d9a227', '#3b7a45'][i % 4]], [box(3, 2.6, 4.2, 0.05).translate(17.8, 1.3, -8 - i * 8.6), ['#8b7a63', '#6c7f86', '#a08a6a'][i % 3]]); for (let i = 0; i < 7; i++) { const z = -8 - i * 8.6; awn.push([box(0.1, 1.9, 3.5).translate(16.3, 1.05, z), '#2a211b'], [box(0.14, 0.62, 4).translate(16.24, 3.1, z), ['#f0e4c8', '#c9402a', '#1f5f7f'][i % 3]]); for (let k = 0; k < 7; k++) awn.push([box(0.5, 0.36 + rnd() * 0.5, 0.42).translate(15.7 + rnd() * 0.3, 0.25, z - 1.6 + k * 0.53), ['#c99a3a', '#b5452a', '#6f8f3c', '#d9c08a', '#3f7893'][Math.floor(rnd() * 5)]]); }
  place(scene, merge(awn), std({ vertexColors: true }));

  // Poles and sagging cables, the signal across the road, and the traffic camera close to us.
  const metal = []; const pole = (x, z, h, r = 0.09) => metal.push([cyl(r * 0.75, r, h, 12).translate(x, h / 2, z), '#8d9498']);
  for (let i = 0; i < 6; i++) { const z = 4 - i * 26; pole(-10.2, z, 8.4, 0.11); metal.push([box(1.7, 0.1, 0.1).translate(-10.2, 7.9, z), '#8d9498']); if (i < 5) for (const x of [-10.9, -10.2, -9.5]) metal.push([tube([[x, 7.98, z], [x, 7.2, z - 13], [x, 7.98, z - 26]], 0.018, 14, 4), '#1c1c1e']); }
  pole(-9, -36, 6.6, 0.16); metal.push([box(8.4, 0.2, 0.2, 0.05).translate(-5, 6.5, -36), '#8d9498']);
  for (const x of [-3.1, -6]) { metal.push([box(0.42, 1.25, 0.32, 0.06).translate(x, 5.8, -35.8), '#16181a']); for (let k = 0; k < 3; k++) metal.push([cyl(0.15, 0.15, 0.16, 18).rotateX(Math.PI / 2).translate(x, 6.2 - k * 0.38, -35.62), k ? '#1d2a20' : '#4a0f0b']); }
  pole(-9.1, 3.4, 6.1, 0.13); metal.push([box(4.6, 0.12, 0.12, 0.04).translate(-6.9, 5.9, 3.4), '#8d9498']); place(scene, merge(metal), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.45 }));
  const redLamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.35, 0.2) }); for (const x of [-3.1, -6]) place(scene, new THREE.CircleGeometry(0.125, 24), redLamp, [x, 6.2, -35.53], [0, 0, 0], false);
  const cctv = new THREE.Group(); cctv.position.set(-5.35, 6.24, 3.1); cctv.rotation.set(-0.3, -0.16, 0); scene.add(cctv);
  const shell = new THREE.MeshPhysicalMaterial({ color: '#eceae4', roughness: 0.4, clearcoat: 0.4 }), blackM = new THREE.MeshPhysicalMaterial({ color: '#101214', roughness: 0.25, clearcoat: 1 });
  place(cctv, box(0.3, 0.28, 0.95, 0.06), shell); place(cctv, box(0.4, 0.035, 1.15, 0.015), shell, [0, 0.18, -0.06]); place(cctv, cyl(0.115, 0.115, 0.1, 28).rotateX(Math.PI / 2), blackM, [0, 0, -0.5]); place(cctv, box(0.08, 0.24, 0.1), shell, [0, -0.22, 0.15]);
  place(cctv, box(0.3, 0.12, 0.03, 0.01), std({ color: '#2a2d30' }), [0, -0.05, 0.485]); const live = place(cctv, new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3b24' }), [0.1, 0.07, 0.48], [0, 0, 0], false);
  place(cctv, tube([[0, -0.05, 0.48], [0.05, -0.1, 0.7], [0.02, -0.4, 0.72], [-0.3, -0.42, 0.4]], 0.018, 16, 6), blackM);

  // The vehicles. Same kinds share their shapes.
  const kinds = { hatch: car({}), sedan: car({ L: 4.3, H: 1.46, boot: 0.62 }), suv: car({ L: 4.3, H: 1.74, W: 1.82, belt: 1.02 }), auto: rickshaw(), truck: truck(), bikeA: bike('#d8d4c8', '#c23a1f'), bikeB: bike('#2f5d8a', '#e9e7e0') };
  const LEFT = [-6.45, -2.75], trafficData = [
    // kind, lane x, z, colour, plate text, yellow plate
    ['hatch', -2.8, -3.6, '#b3261a', 'SALADI 01'], ['truck', -6.4, -9.2, null, 'HELLO 26', 1], ['sedan', -2.75, -9.6, '#e9e8e3', 'AKASH 07'], ['auto', -4.75, -3.2, null, 'HELLO 05', 1], ['suv', -2.8, -15.6, '#23292e', 'SKY 0600'],
    ['hatch', -6.4, -17.2, '#3f6f93', 'HELLO 11'], ['bikeA', -4.55, -8.2, null, 'SKY 1021'], ['bikeB', -4.7, -13.6, null, 'AKASH 23'], ['sedan', -6.3, -23.4, '#8f9599', 'SALADI 04'], ['auto', -2.9, -21.4, null, 'HELLO 08', 1], ['hatch', -2.8, -26.2, '#e6e4dc', 'SKY 2400'], ['bikeA', -7.75, -4.4, null, 'HELLO 03'],
    // the other side, moving
    ['suv', 3.7, 0, '#e9e8e3', 'SKY 0711', 0, 1], ['hatch', 7.1, 22, '#c08a1e', 'AKASH 12', 0, 1], ['truck', 3.7, 48, null, 'HELLO 77', 1, 1], ['auto', 7.2, 66, null, 'HELLO 30', 1, 1], ['sedan', 3.7, 88, '#3a4a55', 'SKY 0908', 0, 1], ['bikeB', 6.2, 104, null, 'SALADI 9', 0, 1], ['hatch', 7.1, 122, '#a9b2b5', 'SKY 0101', 0, 1],
  ].slice(0, high ? 19 : 16);
  const paintM = new THREE.MeshPhysicalMaterial({ roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, vertexColors: true }), glassM = new THREE.MeshPhysicalMaterial({ color: '#10171b', roughness: 0.06, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.5 }), trimM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.35 });
  const wheels = trafficData.reduce((s, v) => s + kinds[v[0]].wheels.length, 0), tyre = new THREE.InstancedMesh(merge([[new THREE.TorusGeometry(0.74, 0.27, 8, 22).rotateY(Math.PI / 2).scale(1.7, 1, 1), '#1a1a1b'], [cyl(0.62, 0.62, 0.62, 24).rotateZ(Math.PI / 2), '#8f979b'], ...Array.from({ length: 5 }, (_, i) => [box(0.7, 0.16, 0.5, 0.04).translate(0, 0, 0.3).rotateX(i / 5 * 6.283), '#3a3d40'])]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }), wheels);
  tyre.castShadow = true; tyre.frustumCulled = false; scene.add(tyre);
  const painted = PAINTED(), cars = trafficData.map(([kind, x, z, colour, text, yellow, moving], i) => {
    const k = kinds[kind], g = new THREE.Group(), side = moving ? 1 : 0; g.position.set(x, 0, z); if (moving) g.rotation.y = Math.PI; else g.rotation.y = (rnd() - 0.5) * 0.05; scene.add(g);
    if (k.paint) { const m = paintM.clone(); m.color.set(colour); place(g, k.paint, m); place(g, k.glass, glassM); } place(g, k.trim, trimM);
    if (kind === 'truck') place(g, new THREE.PlaneGeometry(2.1, 1.27), std({ map: painted, roughness: 0.6 }), [0, 1.72, 3.27]);
    const p = plateTexture(text, yellow), [px, py, pz, pw, ph] = k.plate; place(g, new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: p.tex, roughness: 0.4 }), [px, py, pz + 0.012], [0, 0, 0], false);
    return { g, k, p, x, z, side, speed: 9.5, seed: i * 1.7 };
  });

  const hero = cars[0], marks = [hero, cars[2], cars[1]].map((c) => { const b = brackets('#ffffff', 0.022).size(c.k.size[0] + 0.35, c.k.size[1] + 0.35); scene.add(b.mesh); return { b, c }; }), tight = brackets('#ffb24d', 0.008).size(0.62, 0.2); scene.add(tight.mesh);
  const anchors = { camera: new THREE.Vector3(-5.35, 6.6, 3) }, m4 = new THREE.Matrix4(), rot = new THREE.Matrix4(), scl = new THREE.Vector3(), p3 = new THREE.Vector3();
  const move = shot([
    { at: 0.1, pos: [-3.5, 8, 8.6], look: [-4, 3.2, -14], fov: 38 }, { at: 0.28, pos: [-4.4, 7.05, 5.5], look: [-4.4, 2.4, -12], fov: 40 }, { at: 0.48, pos: [-0.9, 2.5, 5.4], look: [-3.3, 0.95, -5], fov: 34 },
    { at: 0.64, pos: [-2.1, 1.05, 2.5], look: [-2.8, 0.78, -2.4], fov: 27 }, { at: 0.74, pos: [-2.9, 1.15, 2.4], look: [-3, 0.85, -3], fov: 29 }, { at: 0.92, pos: [-3.6, 6.4, 7], look: [-3.8, 3.4, -14], fov: 38 },
  ]);
  let readAt = -99, told = true, now = 0;
  return { scene, camera, anchors, bloom: { strength: 0.18, radius: 0.5, threshold: 1 }, exposure: 0.84, shadowEvery: 3,
    act(name) { if (name === 'read') { readAt = now; told = false; } },
    update({ t, hour, time, pointer, tall }) {
      now = time; sky.set(hour, time); sun.set(sky.light); scene.fog.color.copy(sky.light.horizon).lerp(sky.light.sun, 0.3); green.forEach((f) => { f.wind.value = time; });
      let w = 0;
      for (const c of cars) {
        const roll = c.side ? time * c.speed : 0; if (c.side) c.g.position.z = ((c.z + roll) % 140) - 120; else c.g.position.y = Math.sin(time * 34 + c.seed) * 0.0016; // engines ticking over
        c.g.updateMatrix();
        for (const [x, y, z, r, wide] of c.k.wheels) { rot.makeRotationX(-roll / r).setPosition(x, y, z).scale(scl.set(wide / 0.9, r, r)); tyre.setMatrixAt(w++, m4.multiplyMatrices(c.g.matrix, rot)); }
      }
      tyre.instanceMatrix.needsUpdate = true;
      live.visible = time % 1.6 < 0.9; cctv.rotation.y = -0.16 + Math.sin(time * 0.35) * 0.05;
      const age = time - readAt, asked = age >= 0 && age < 6.5, seen = smooth(0.24, 0.32, t) * (1 - smooth(0.8, 0.85, t)), close = smooth(0.56, 0.62, t) * (1 - smooth(0.76, 0.8, t));
      marks.forEach(({ b, c }, i) => { b.mesh.position.set(c.x, c.k.size[1] / 2, c.z + c.k.size[2] / 2 * 0.9); b.set(smooth(i * 0.25, i * 0.25 + 0.5, seen) * (1 - close), 1); });
      const hold = asked ? smooth(0, 0.5, age) * (1 - smooth(5.8, 6.4, age)) : close; tight.mesh.position.set(...hero.k.plate.slice(0, 3)).applyMatrix4(hero.g.matrix); tight.set(hold, asked ? smooth(0.4, 0.8, age) : hold);
      hero.p.light(asked ? Math.max(0, Math.min(hero.p.text.length, Math.floor((age - 0.8) / 0.14))) : Math.round(hero.p.text.length * smooth(0.62, 0.7, t) * (t < 0.8 ? 1 : 0)));
      if (!told && age > 0.9 + hero.p.text.length * 0.14) { told = true; emit('plate', { text: hero.p.text }); }
      move(camera, t); if (tall) camera.fov += 15; camera.position.x += pointer.x * 0.25; camera.position.y += pointer.y * 0.12;
    },
    dispose() { scene.environment.dispose(); disposeAll(scene); } };
}
