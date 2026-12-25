import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createSky, createSun, skyEnv } from '../sky.js';
import { brackets, canvasTexture, clamp, disposeAll, lerp, merge, seeded, shot, smooth, softDot, tube } from '../kit.js';

// A cotton leaf up close, one centimetre to the unit, with the pest detector looking at it.
const LOBES = [[90, 1, 21], [34, 0.86, 20], [146, 0.88, 20], [-18, 0.6, 20], [198, 0.62, 20]]; // angle, length, width
const SIZE = 9;
const RAD = Math.PI / 180;

// How far the leaf reaches in a direction.
function reach(a) {
  let r = 0.34;
  for (const [at, len, w] of LOBES) { const d = Math.atan2(Math.sin(a - at * RAD), Math.cos(a - at * RAD)) / (w * RAD); r = Math.max(r, len * Math.exp(-Math.pow(Math.abs(d), 1.7) * 0.62)); }
  const back = Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))); // notch where the stem joins
  return r * lerp(0.35, 1, smooth(0, 0.5, back)) * (1 + 0.012 * Math.sin(a * 61) + 0.008 * Math.sin(a * 37));
}

// Height of the leaf's surface: it folds along the main veins, curls down at the tips and ripples.
function lift(x, y) {
  const r = Math.hypot(x, y) / SIZE, a = Math.atan2(y, x); let fold = 0;
  for (const [at] of LOBES) { const d = Math.atan2(Math.sin(a - at * RAD), Math.cos(a - at * RAD)); fold += Math.exp(-d * d * 60) * r; }
  return -0.55 * fold - 2.1 * r * r * r + 0.16 * Math.sin(x * 1.3 + y * 0.6) * r + 0.12 * Math.sin(y * 1.9 - x * 0.8) * r;
}

function veins(g, s, at) { // calls at(width) before each stroke
  const line = (x0, y0, a, len, w, depth) => {
    const pts = [[x0, y0]]; let x = x0, y = y0, b = a; const n = 14;
    for (let i = 1; i <= n; i++) { b += Math.sin(i * 1.7 + a * 9) * 0.012; x += Math.cos(b) * (len / n); y += Math.sin(b) * (len / n); pts.push([x, y]); }
    for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); at(w * (1 - (i / n) * 0.8)); g.stroke(); }
    if (depth < 3) for (let i = 1; i < n; i += 1) { const l = len * (depth ? 0.26 : 0.34) * (1 - i / (n * 1.15)); if (l > s * 0.008) line(...pts[i], a + (i % 2 ? 1 : -1) * (0.75 + 0.1 * Math.sin(i * 5)), l, w * 0.42, depth + 1); }
  };
  for (const [deg, len] of LOBES) line(s / 2, s / 2, -deg * RAD, len * s * 0.47, s * 0.0075, 0);
}

function leafMaps(s) {
  const rnd = seeded(5);
  const blots = Array.from({ length: 260 }, () => [rnd() * s, rnd() * s, (0.01 + rnd() * 0.05) * s, rnd()]);
  const holes = [[0.66, 0.3, 0.018], [0.7, 0.335, 0.011], [0.3, 0.37, 0.014], [0.44, 0.17, 0.01], [0.27, 0.56, 0.012]];
  const map = canvasTexture(s, s, (g) => {
    g.fillStyle = '#3f7a2c'; g.fillRect(0, 0, s, s);
    for (const [x, y, r, k] of blots) { const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, k > 0.8 ? 'rgba(150,165,60,.3)' : k > 0.4 ? 'rgba(38,92,34,.4)' : 'rgba(92,142,56,.35)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.lineCap = 'round'; veins(g, s, (w) => { g.strokeStyle = 'rgba(20,56,20,.3)'; g.lineWidth = w * 3; }); veins(g, s, (w) => { g.strokeStyle = w > s * 0.002 ? '#b9c67c' : 'rgba(158,184,104,.75)'; g.lineWidth = Math.max(0.7, w); });
    for (const [x, y, r] of holes) { const c = g.createRadialGradient(x * s, y * s, r * s * 0.7, x * s, y * s, r * s * 2.3); c.addColorStop(0, '#5b3a17'); c.addColorStop(0.4, 'rgba(140,110,40,.8)'); c.addColorStop(1, 'rgba(140,130,40,0)'); g.fillStyle = c; g.beginPath(); g.arc(x * s, y * s, r * s * 2.3, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of holes) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = r * s * (0.8 + 0.3 * Math.sin(i * 2.3 + x * 40)); g.lineTo(x * s + Math.cos(a) * q, y * s + Math.sin(a) * q); } g.fill(); } g.globalCompositeOperation = 'source-over';
  });
  const bump = canvasTexture(s, s, (g) => {
    g.fillStyle = '#888'; g.fillRect(0, 0, s, s); const d = seeded(9);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${d() > 0.5 ? '255,255,255' : '0,0,0'},.07)`; g.beginPath(); g.arc(d() * s, d() * s, (0.002 + d() * 0.004) * s, 0, 7); g.fill(); }
    g.lineCap = 'round'; veins(g, s, (w) => { g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = w * 2.6 + 1; }); veins(g, s, (w) => { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = Math.max(0.8, w); });
  });
  bump.colorSpace = THREE.NoColorSpace; return { map, bump };
}

function leafGeometry(rings, around) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= around; j++) {
    const a = (j / around) * Math.PI * 2, r = (i / rings) * reach(a) * SIZE, x = Math.cos(a) * r, y = Math.sin(a) * r;
    pos.push(x, y, lift(x, y)); uv.push(0.5 + x / SIZE * 0.47, 0.5 + y / SIZE * 0.47);
    if (i < rings && j < around) { const k = i * (around + 1) + j; idx.push(k, k + around + 1, k + 1, k + 1, k + around + 1, k + around + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Red cotton bug: orange-red with a black patch and wing tip, a pale collar and long black legs. Faces +y.
function createBug() {
  const bug = new THREE.Group(), shell = canvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = '#c62a12'; g.fillRect(0, 0, w, h); const c = g.createLinearGradient(0, 0, w, 0); c.addColorStop(0, 'rgba(90,8,0,.6)'); c.addColorStop(0.5, 'rgba(255,120,50,.35)'); c.addColorStop(1, 'rgba(90,8,0,.6)'); g.fillStyle = c; g.fillRect(0, 0, w, h);
  });
  const smoothRed = new THREE.MeshPhysicalMaterial({ map: shell, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 }), black = new THREE.MeshPhysicalMaterial({ color: '#15110f', roughness: 0.38, clearcoat: 0.5 }), pale = new THREE.MeshStandardMaterial({ color: '#efe3c8', roughness: 0.6 });
  const add = (geo, mat, p, s, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; bug.add(m); return m; };
  const ball = new THREE.SphereGeometry(1, 32, 20);
  add(ball, black, [0, -0.15, 0.3], [0.38, 0.88, 0.24]); // belly
  add(ball, smoothRed, [0, -0.02, 0.38], [0.43, 0.8, 0.24]); // wings
  add(ball, black, [0, -0.72, 0.36], [0.3, 0.42, 0.15]); // wing tip
  add(ball, black, [-0.21, -0.12, 0.555], [0.085, 0.1, 0.05]); add(ball, black, [0.21, -0.12, 0.555], [0.085, 0.1, 0.05]);
  add(ball, black, [0, 0.38, 0.52], [0.16, 0.2, 0.1], [-0.35, 0, 0]); // the small triangle between the wings
  add(ball, smoothRed, [0, 0.66, 0.4], [0.36, 0.22, 0.2], [-0.2, 0, 0]);
  add(new THREE.TorusGeometry(0.255, 0.035, 8, 28), pale, [0, 0.83, 0.39], [1, 0.72, 1], [Math.PI / 2 - 0.2, 0, 0]);
  add(ball, smoothRed, [0, 0.98, 0.38], [0.19, 0.24, 0.16]);
  for (const s of [-1, 1]) add(ball, black, [0.17 * s, 1.02, 0.42], [0.065, 0.075, 0.07]);
  const feelers = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(0.08 * s, 1.16, 0.4); const m = new THREE.Mesh(tube([[0, 0, 0], [0.22 * s, 0.35, 0.22], [0.48 * s, 0.72, 0.16], [0.62 * s, 1.2, -0.05]], 0.022, 18, 6), black); m.castShadow = true; g.add(m); bug.add(g); return g; });
  const legs = [];
  [[0.62, 0.75, 0.55], [0.25, 0.95, -0.05], [-0.1, 1.2, -0.85]].forEach(([y, out, fwd], i) => [-1, 1].forEach((s) => {
    const g = new THREE.Group(); g.position.set(0.24 * s, y, 0.3);
    const m = new THREE.Mesh(tube([[0, 0, 0], [out * 0.32 * s, fwd * 0.35, 0.3], [out * 0.55 * s, fwd * 0.6, 0.34], [out * 0.85 * s, fwd * 0.95, -0.08], [out * s, fwd * 1.15, -0.28], [out * 1.12 * s, fwd * 1.35, -0.29]], 0.034, 26, 7), black);
    m.castShadow = true; g.add(m); bug.add(g); legs.push({ g, s, phase: ((i + (s > 0 ? 1 : 0)) % 2) * Math.PI });
  }));
  return { bug, set(walk, time, clean) {
    for (const { g, s, phase } of legs) { const a = walk + phase; g.rotation.z = Math.sin(a) * 0.2 * s; g.rotation.y = -Math.max(0, Math.cos(a)) * 0.16 * s; }
    legs[1].g.rotation.x = legs[0].g.rotation.x = clean * (0.35 + 0.12 * Math.sin(time * 17));
    feelers.forEach((f, i) => f.rotation.set(Math.sin(time * 2.3 + i * 2) * 0.14 - clean * 0.3, 0, Math.sin(time * 1.7 + i) * 0.16));
  } };
}

// Arduino Nano 33 BLE with the little camera on wires. x along the board, z out of it.
function createBoard() {
  const all = new THREE.Group(), box = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, r);
  const print = canvasTexture(1024, 410, (g, w, h) => {
    g.fillStyle = '#0c5a63'; g.fillRect(0, 0, w, h); const r = seeded(3); g.strokeStyle = 'rgba(70,160,165,.5)'; g.lineWidth = 3;
    for (let i = 0; i < 46; i++) { let x = r() * w, y = 60 + r() * (h - 120); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { if (r() > 0.5) x += (r() - 0.5) * 260; else y = clamp(y + (r() - 0.5) * 160, 50, h - 50); g.lineTo(x, y); } g.stroke(); g.fillStyle = '#c9b26a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    for (let i = 0; i < 15; i++) for (const y of [26, h - 26]) { const x = 62 + i * 64; g.fillStyle = '#d9b75c'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '600 15px sans-serif'; g.textAlign = 'center'; g.fillText(['TX', 'RX', 'RST', 'GND', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'][i], x, y === 26 ? 62 : h - 48); }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '700 26px sans-serif'; g.fillText('NANO 33 BLE', 420, 330);
  });
  const pcb = new THREE.Mesh(box(4.5, 1.8, 0.16, 0.05), [0, 0, 0, 0, 1, 0].map((f) => new THREE.MeshPhysicalMaterial(f ? { map: print, roughness: 0.45, clearcoat: 0.4 } : { color: '#0b4d55', roughness: 0.5 })));
  // The rounded box carries its own groups, one per side, so the print lands on the front.
  const steel = new THREE.MeshStandardMaterial({ color: '#c9ccce', metalness: 0.95, roughness: 0.32 }), dark = new THREE.MeshPhysicalMaterial({ color: '#15171a', roughness: 0.5, clearcoat: 0.25 }), gold = new THREE.MeshStandardMaterial({ color: '#d9ab4a', metalness: 1, roughness: 0.3 });
  const put = (geo, mat, x, y, z, to = all) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
  all.add(pcb); pcb.castShadow = pcb.receiveShadow = true;
  put(box(1.1, 1, 0.2, 0.03), steel, 1.35, 0, 0.18); put(box(0.78, 0.78, 0.3, 0.06), steel, -2.15, 0, 0.2); put(box(0.42, 0.42, 0.09), dark, -0.55, 0.12, 0.12); put(box(0.34, 0.22, 0.14), steel, 0.2, -0.05, 0.14); put(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16).rotateX(Math.PI / 2), dark, 0.2, -0.05, 0.24);
  const bits = new THREE.InstancedMesh(box(0.11, 0.06, 0.05, 0.01), dark, 16), pins = new THREE.InstancedMesh(box(0.06, 0.06, 0.75, 0.01), gold, 30), m4 = new THREE.Matrix4(), r = seeded(12);
  for (let i = 0; i < 16; i++) bits.setMatrixAt(i, m4.makeRotationZ(r() > 0.5 ? 1.57 : 0).setPosition(-1.6 + r() * 2.3, (r() - 0.5) * 1, 0.1));
  for (let i = 0; i < 30; i++) pins.setMatrixAt(i, m4.makeTranslation(-1.97 + (i % 15) * 0.281, i < 15 ? 0.79 : -0.79, -0.26)); all.add(bits, pins);
  const led = put(box(0.13, 0.08, 0.07, 0.02), new THREE.MeshStandardMaterial({ color: '#dfffe6', emissive: '#37ff7a', emissiveIntensity: 0 }), -1.35, 0.42, 0.11);
  // Camera: a square board, a black barrel and a glass front.
  const eye = new THREE.Group(); eye.position.set(-0.2, 2.35, 0.75); all.add(eye);
  put(box(1.7, 1.7, 0.14, 0.05), new THREE.MeshPhysicalMaterial({ color: '#1b3a8a', roughness: 0.45, clearcoat: 0.4 }), 0, 0, 0, eye); put(box(0.86, 0.86, 0.3, 0.05), dark, 0, 0, 0.2, eye);
  const round = (a, b, d, z, mat) => put(new THREE.CylinderGeometry(a, b, d, 40).rotateX(Math.PI / 2), mat, 0, 0, z, eye);
  round(0.36, 0.38, 0.36, 0.5, dark); round(0.4, 0.4, 0.07, 0.62, steel); round(0.3, 0.3, 0.02, 0.69, new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.6 }));
  const glass = put(new THREE.SphereGeometry(0.34, 32, 16, 0, 6.3, 0, 0.9).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#1a1440', roughness: 0.04, metalness: 0.3, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, envMapIntensity: 2.2 }), 0, 0, 0.47, eye); glass.castShadow = false;
  for (const x of [-0.68, 0.68]) for (const y of [-0.68, 0.68]) put(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12).rotateX(Math.PI / 2), steel, x, y, 0.08, eye);
  const wires = merge(['#b3261e', '#1c1c1e', '#d8a21b', '#2a6fc0', '#e8e6df', '#3c8a4b', '#c4601f'].map((c, i) => [tube([[-1.3 + i * 0.281, 0.79, -0.5], [-1.5 + i * 0.3, 1.2 + (i % 3) * 0.14, -1 - (i % 2) * 0.24], [-1 + i * 0.22, 1.7 + (i % 2) * 0.2, -0.75 - (i % 3) * 0.2], [-0.8 + i * 0.2, 1.72, -0.1], [-0.8 + i * 0.2, 1.72, 0.7]], 0.05, 34, 7), c]));
  const w = new THREE.Mesh(wires, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.3 })); w.castShadow = true; all.add(w);
  const grain = canvasTexture(128, 1024, (g, a, b) => { g.fillStyle = '#8d6a45'; g.fillRect(0, 0, a, b); const q = seeded(7); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${q() > 0.5 ? '50,30,14' : '200,160,110'},${0.08 + q() * 0.22})`; g.lineWidth = 0.6 + q() * 2; const x = q() * a; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8 * q(), b * 0.3, x - 8 * q(), b * 0.7, x + 4, b); g.stroke(); } });
  const stake = put(box(1.1, 26, 0.7, 0.12), new THREE.MeshStandardMaterial({ map: grain, bumpMap: grain, bumpScale: 1.5, roughness: 0.85 }), 0.1, -9.4, -1.02); stake.rotation.z = 0.02;
  return { all, eye, led };
}

// Something far out of focus, painted small and stretched.
const blurred = (w, h, draw) => { const t = canvasTexture(w, h, draw); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };

export default async function create({ renderer, quality, emit }) {
  const high = quality === 'high', scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 2000), sky = createSky(), sun = createSun({ size: 13, map: high ? 2048 : 1024 });
  scene.environment = skyEnv(renderer, 8.2); scene.environmentIntensity = 0.75; scene.fog = new THREE.Fog('#fff', 40, 190); scene.add(sky.mesh, sun.group);

  const u = { sweep: { value: -1 }, back: { value: 1 }, toSun: { value: new THREE.Vector3() }, tint: { value: new THREE.Color() } };
  const { map, bump } = leafMaps(high ? 2048 : 1024);
  const leafMat = new THREE.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 5, roughness: 0.52, side: THREE.DoubleSide, alphaTest: 0.5, sheen: 0.4, sheenColor: '#c9e0a0', sheenRoughness: 0.6 });
  leafMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float sweep, back; uniform vec3 toSun, tint;\nvoid main() {')
      // Light through the leaf from behind, and the thin line the detector draws over it.
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 sunV = normalize((viewMatrix * vec4(toSun, 0.)).xyz); float through = max(0., -dot(normal, sunV)) + .12;
        totalEmissiveRadiance += diffuseColor.rgb * diffuseColor.rgb * vec3(2.6, 2.4, .7) * tint * through * back;
        float at = vMapUv.y - sweep; totalEmissiveRadiance += vec3(.55, 1., .8) * (exp(-at * at * 90000.) * 1.6 + step(0., at) * exp(-at * 26.) * .16);`);
  };
  const leaf = new THREE.Group(), blade = new THREE.Mesh(leafGeometry(high ? 80 : 44, high ? 420 : 220), leafMat); blade.castShadow = blade.receiveShadow = true;
  const stemMat = new THREE.MeshStandardMaterial({ color: '#6f7d3a', roughness: 0.6 }), stem = new THREE.Mesh(tube([[0, 0, -0.1], [0.1, -2, -1.4], [-0.6, -6, -4], [-2.4, -12, -5]], 0.24, 30, 10), stemMat); stem.castShadow = true;
  leaf.add(blade, stem); leaf.rotation.set(-0.62, -0.18, 0.1); scene.add(leaf);

  // Dew along the veins and the edge.
  const rnd = seeded(21), n = high ? 170 : 80, drop = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#e6f3e2', transparent: true, opacity: 0.42, roughness: 0.02, clearcoat: 1, specularIntensity: 1, envMapIntensity: 1.8, depthWrite: false }), n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = reach(a) * SIZE * Math.sqrt(0.08 + rnd() * 0.84), x = Math.cos(a) * r, y = Math.sin(a) * r, s = 0.05 + rnd() ** 4 * 0.3; o.position.set(x, y, lift(x, y) + s * 0.25); o.scale.set(s, s * (0.9 + rnd() * 0.3), s * 0.6); o.updateMatrix(); drop.setMatrixAt(i, o.matrix); }
  leaf.add(drop);

  const { bug, set: moveBug } = createBug(); bug.scale.setScalar(0.92); leaf.add(bug);
  const kit = createBoard(); kit.all.position.set(8.8, 4.6, 7.4); kit.all.scale.setScalar(0.95); scene.add(kit.all);

  // Rows of cotton, far out of focus, and soft leaves close to the lens.
  const rows = blurred(160, 72, (g, w, h) => { const q = seeded(31); const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, 'rgba(120,150,110,0)'); c.addColorStop(0.24, 'rgba(110,140,90,.9)'); c.addColorStop(0.6, '#4d6d33'); c.addColorStop(1, '#2c401d'); g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { const d = q(), y = 14 + d * d * 56, r = 0.8 + d * 4.6; g.fillStyle = q() > 0.5 ? `rgba(${70 + q() * 60},${105 + q() * 50},45,.45)` : 'rgba(30,50,22,.4)'; g.beginPath(); g.arc(q() * w, y, r, 0, 7); g.fill(); }
    for (let i = 0; i < 70; i++) { const d = q(), y = 16 + d * d * 48; g.fillStyle = `rgba(255,250,238,${0.45 + q() * 0.4})`; g.beginPath(); g.arc(q() * w, y, 0.7 + d * 2, 0, 7); g.fill(); } });
  const farMat = new THREE.MeshBasicMaterial({ map: rows, transparent: true, depthWrite: false, fog: true }), far = new THREE.Mesh(new THREE.CylinderGeometry(95, 95, 62, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76), farMat); farMat.side = THREE.BackSide; far.position.set(0, -14, 10); far.renderOrder = 1; scene.add(far);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(120, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3a4423', roughness: 1 })); ground.position.y = -30; scene.add(ground);
  const near = blurred(64, 64, (g, w) => { g.translate(w / 2, w / 2); g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.283, r = reach(a) * 26; g.lineTo(Math.cos(a) * r, -Math.sin(a) * r); } g.shadowColor = '#2c4a1c'; g.shadowBlur = 6; g.fillStyle = '#35561f'; g.fill(); });
  const nearMat = new THREE.MeshBasicMaterial({ map: near, transparent: true, depthWrite: false }), nearLeaves = [[-13, -5, 13, 13, 0.6], [14.5, -7, 14, 12, 2.4], [-5, -11, 17, 11, 1.2], [-17, 8, 6, 12, 3.6]].map(([x, y, z, s, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), nearMat); m.position.set(x, y, z); m.rotation.z = r; m.renderOrder = 20; scene.add(m); return m; });
  const mid = [[-15, 3, -18, 15, 0.3], [13, -4, -14, 14, 2], [4, 10, -26, 13, 4], [-7, -9, -9, 13, 5.2], [22, 7, -24, 14, 1]].map(([x, y, z, s, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), nearMat.clone()); m.position.set(x, y, z); m.rotation.z = r; m.renderOrder = 2; scene.add(m); return m; });

  const dustN = high ? 170 : 70, dp = new Float32Array(dustN * 3).map((_, i) => (rnd() - 0.5) * [44, 28, 40][i % 3]), dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ map: softDot(), size: 0.3, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  const mark = brackets('#ffffff', 0.035).size(3.1, 3.6); scene.add(mark.mesh);
  const anchors = { pest: new THREE.Vector3(), board: new THREE.Vector3() }, spot = new THREE.Vector3(), normalAt = new THREE.Vector3();
  const move = shot([
    { at: 0.1, pos: [-15, -1, 17], look: [-2, 0.5, 0], fov: 34 }, { at: 0.3, pos: [-6.5, 1.8, 13], look: [0.2, 1.2, 0.5], fov: 32 }, { at: 0.5, pos: [2.6, 4.6, 15.5], look: [2.6, 2.3, 1.6], fov: 34 },
    { at: 0.7, pos: [10.5, 8.2, 20], look: [4, 2.7, 2.5], fov: 34 }, { at: 0.9, pos: [13, 9.6, 23], look: [4.2, 4, 0], fov: 35 },
  ]);
  let scanAt = -99, told = true, now = 0;
  return { scene, camera, anchors, bloom: { strength: 0.28, radius: 0.7, threshold: 0.95 }, exposure: 0.95,
    act(name) { if (name === 'scan') { scanAt = now; told = false; } },
    update({ t, hour, time, pointer, tall }) {
      now = time; sky.set(hour, time); sun.set(sky.light); const l = sky.light;
      scene.fog.color.copy(l.horizon).lerp(l.mid, 0.3); farMat.color.copy(l.sun).multiplyScalar(0.62).lerp(l.mid, 0.25); nearMat.color.copy(l.mid).multiplyScalar(0.5); mid.forEach((m) => m.material.color.copy(l.sun).multiplyScalar(0.75));
      u.toSun.value.copy(l.dir); u.tint.value.copy(l.sun).multiplyScalar(l.power * 0.42);
      const breeze = Math.sin(time * 0.9) * 0.5 + Math.sin(time * 2.1 + 1) * 0.22;
      leaf.rotation.z = 0.1 + breeze * 0.012; leaf.rotation.x = -0.62 + breeze * 0.01;
      nearLeaves.forEach((m, i) => { m.position.y += (Math.sin(time * 0.8 + i) * 0.35 - (m.userData.s || 0)); m.userData.s = Math.sin(time * 0.8 + i) * 0.35; });
      // Walk a little, stop, clean the feelers, walk on.
      const c = time % 9, step = Math.floor(time / 9), part = smooth(0, 3.4, c), on = c < 3.4 ? 1 : 0, wander = (k) => [0.9 + Math.sin(k * 1.9) * 0.55, 1.5 + Math.cos(k * 2.6) * 0.8];
      const [ax, ay] = wander(step), [bx, by] = wander(step + 1), x = lerp(ax, bx, part), y = lerp(ay, by, part);
      bug.position.set(x, y, lift(x, y) - 0.02); const head = Math.atan2(by - ay, bx - ax) - Math.PI / 2; bug.rotation.set(0, 0, 0);
      const e = 0.25; normalAt.set(-(lift(x + e, y) - lift(x - e, y)) / (2 * e), -(lift(x, y + e) - lift(x, y - e)) / (2 * e), 1).normalize(); bug.quaternion.setFromUnitVectors(Object3DUp, normalAt); bug.rotateZ(head);
      moveBug(on * c * 11, time, smooth(4.6, 5.1, c) * (1 - smooth(7.4, 7.9, c)));
      leaf.updateMatrixWorld(); spot.set(x, y, lift(x, y) + 0.4).applyMatrix4(leaf.matrixWorld); anchors.pest.copy(spot);
      kit.all.lookAt(spot.x, spot.y + 1.6, spot.z); kit.eye.position.y = 2.35; anchors.board.set(9.6, 5, 8);
      // The scan: once by itself on the way through, and again whenever asked.
      const age = time - scanAt, asked = age >= 0 && age < 7, k = asked ? age / 1.5 : lerp(0, 1, smooth(0.5, 0.6, t)), got = asked ? smooth(1.35, 1.8, age) * (1 - smooth(6.2, 7, age)) : smooth(0.585, 0.62, t) * (1 - smooth(0.76, 0.8, t));
      u.sweep.value = k > 0.001 && k < 0.999 ? lerp(1.02, -0.05, k) : -1; mark.mesh.position.copy(spot); mark.set(got, asked ? smooth(1.8, 2.1, age) : got);
      kit.led.material.emissiveIntensity = got > 0.2 ? 5 : u.sweep.value > -1 ? (Math.sin(time * 40) > 0 ? 3 : 0.2) : 0.15;
      if (!told && age > 1.8) { told = true; emit('found', { label: 'Red cotton bug' }); }
      dust.rotation.y = time * 0.012; dust.position.y = Math.sin(time * 0.2) * 0.6; dust.material.color.copy(l.sun);
      move(camera, t); if (tall) camera.fov += 16; camera.position.x += pointer.x * 0.5; camera.position.y += pointer.y * 0.3;
    },
    dispose() { scene.environment.dispose(); disposeAll(scene); } };
}
const Object3DUp = new THREE.Vector3(0, 0, 1);
