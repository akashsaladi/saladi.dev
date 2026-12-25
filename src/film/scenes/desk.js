import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createSky, createSun, skyEnv } from '../sky.js';
import { canvasTexture, clamp, disposeAll, easeInOut, lerp, merge, seeded, shot, smooth, softDot, tube } from '../kit.js';
import { facade, foliage, place } from '../props.js';

// A desk on the terrace late in the afternoon. One unit is ten centimetres.
const box = (w, h, d, r = 0.05, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cyl = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);
const TOP = 7.4, W = 1600, H = 1000;

// ---- what is on the screen ----
const JOBS = [['Bluebell Studio', 'Web developer intern', 4.6], ['Tidewater Robotics', 'Computer vision intern', 4.4], ['Lantern Maps', 'Front-end intern', 4.1], ['Quiet Harbour', 'ML engineer intern', 3.8], ['Copper Kettle', 'App developer', 3.2], ['Northfield Labs', 'Research assistant', 2.9]];
const FIELDS = [['Full name', 'Akash Saladi'], ['Email', 'akash@saladi.dev'], ['University', 'SRM University AP'], ['Portfolio', 'saladi.dev'], ['Why this role?', 'I like small tools that do one job well.']];
const LETTERS = FIELDS.reduce((n, f) => n + f[1].length, 0), STEPS = LETTERS + 4; // then resume, tick, done
const BUTTON = { x: 690, y: 850, w: 330, h: 84 };

function drawApp(g, step, mode) { // mode: 0 waiting, 1 pressed, 2 sent
  const f = (w, s) => { g.font = `${w} ${s}px "Mona Sans Variable", "Segoe UI", Arial, sans-serif`; }, text = (t, x, y, c = '#1c2430') => { g.fillStyle = c; g.fillText(t, x, y); };
  const round = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  g.fillStyle = '#f7f5f0'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9e5db'; g.fillRect(0, 0, W, 62); ['#e0614f', '#e3b341', '#5fae5b'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 30, 31, 9, 0, 7); g.fill(); });
  g.textBaseline = 'middle'; f(600, 24); g.textAlign = 'center'; text('Job Desk', W / 2, 33); g.textAlign = 'left';
  g.fillStyle = '#efebe2'; g.fillRect(0, 62, 560, H - 62); f(700, 34); text('Roles', 40, 116); f(500, 20); text('example listings, scored out of 5', 145, 119, '#7b776d');
  JOBS.forEach(([who, role, score], i) => { const y = 160 + i * 122; if (!i) round(20, y, 520, 108, 14, '#ffffff'); f(650, 27); text(role, 44, y + 38); f(450, 22); text(who, 44, y + 74, '#6b6a66'); f(700, 34); g.textAlign = 'right'; text(score.toFixed(1), 512, y + 40, score > 4 ? '#1c7a4b' : score > 3.5 ? '#a8700f' : '#9a4a3c'); g.textAlign = 'left'; g.fillStyle = '#dcd7ca'; g.fillRect(402, y + 72, 110, 7); g.fillStyle = score > 4 ? '#1c7a4b' : score > 3.5 ? '#c78b1c' : '#b05f50'; g.fillRect(402, y + 72, 110 * score / 5, 7); });
  f(700, 42); text('Web developer intern', 610, 122); f(450, 24); text('Bluebell Studio', 610, 164, '#6b6a66');
  let left = step, caret = false;
  FIELDS.forEach(([label, value], i) => {
    const wide = i === 4, x = i % 2 && !wide ? 1000 : 610, y = 210 + Math.floor(i / 2) * 122, w = wide ? 750 : 360, typed = clamp(left, 0, value.length), active = left > 0 && left < value.length; left -= value.length;
    f(550, 21); text(label, x, y, '#55534e'); round(x, y + 18, w, 62, 9, active ? '#2f6fd6' : '#cfcabd'); round(x + 2.5, y + 20.5, w - 5, 57, 7, '#fff'); f(500, 26); text(value.slice(0, typed), x + 18, y + 50);
    if (active && !caret) { caret = true; g.fillStyle = '#2f6fd6'; g.fillRect(x + 22 + g.measureText(value.slice(0, typed)).width, y + 34, 3, 32); }
  });
  const extra = step - LETTERS; f(550, 21); text('Resume', 610, 590, '#55534e'); round(610, 610, 750, 72, 9, extra > 0 ? '#e3efe6' : '#eeeade'); f(550, 24); text(extra > 0 ? 'resume-bluebell-studio.pdf, made for this role' : 'Making a resume for this role', 640, 647, extra > 0 ? '#1c5a3a' : '#8a867c');
  round(610, 716, 34, 34, 7, extra > 1 ? '#1c7a4b' : '#cfcabd'); if (extra > 1) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(618, 733); g.lineTo(625, 741); g.lineTo(637, 725); g.stroke(); } else round(613, 719, 28, 28, 5, '#fff'); f(480, 24); text('Everything checked against my notes', 662, 734);
  const ready = extra > 2, b = BUTTON, sink = mode === 1 ? 4 : 0;
  if (mode === 2) { f(700, 44); text('Sent by you.', 610, 860, '#1c7a4b'); f(480, 24); text('Saved in the tracker as applied', 610, 912, '#6b6a66'); }
  else { round(b.x - 80 + sink, b.y - 40 + sink, b.w - sink * 2, b.h - sink * 2, 14, ready ? (mode ? '#a83b14' : '#d9531e') : '#d8d3c6'); f(700, 34); g.textAlign = 'center'; text('Submit', b.x - 80 + b.w / 2, b.y + 4, ready ? '#fff' : '#a19c8f'); g.textAlign = 'left'; if (ready) { f(480, 24); text('This one is yours to press', 970, b.y + 4, '#55534e'); } }
  // Resume preview down the side.
  round(1400, 190, 170, 240, 5, '#fff'); g.strokeStyle = '#d5d0c4'; g.lineWidth = 2; g.strokeRect(1400, 190, 170, 240); f(700, 15); text('Akash Saladi', 1416, 214); for (let i = 0; i < 14; i++) { g.fillStyle = i % 5 ? '#d3cfc6' : '#8d8a82'; g.fillRect(1416, 236 + i * 13, (i % 5 ? 120 : 60) + (i * 37) % 20, 4); }
}

// Cloth or paper moved by the wind: `held` says how much each vertex may move.
function flutter(mat, held, amount) {
  const wind = { value: 0 };
  mat.onBeforeCompile = (s) => { s.uniforms.wind = wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wind;').replace('#include <begin_vertex>', `#include <begin_vertex>\n float loose = ${held}; transformed.z += (sin(wind * 2.1 + position.x * 1.1 + position.y * .6) + .5 * sin(wind * 3.7 + position.x * 2.3)) * loose * ${amount.toFixed(3)};`); };
  return wind;
}

function planeShape() { // folded paper dart, nose at -z
  const g = new THREE.BufferGeometry(), v = [0, 0, -1.5, 0.95, 0.16, 1.2, 0.12, 0.1, 1.2, 0, 0, -1.5, -0.12, 0.1, 1.2, -0.95, 0.16, 1.2, 0, 0, -1.5, 0.12, 0.1, 1.2, 0, -0.42, 1.2, 0, 0, -1.5, 0, -0.42, 1.2, -0.12, 0.1, 1.2];
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}

export default async function create({ renderer, quality, emit }) {
  const high = quality === 'high', scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 3000), sky = createSky(), sun = createSun({ size: 21, map: high ? 2048 : 1024, at: new THREE.Vector3(0, 6, -3) });
  scene.environment = skyEnv(renderer, 17); scene.environmentIntensity = 0.7; scene.fog = new THREE.Fog('#fff', 90, 900); scene.add(sky.mesh, sun.group); sun.sun.shadow.normalBias = 0.05;
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, ...o }), rnd = seeded(23);

  // Terrace: worn tiles, a low wall, plants, the water tank, washing on the line.
  const tiles = canvasTexture(1024, 1024, (g, w) => { const r = seeded(2), n = 8, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = r(); g.fillStyle = `hsl(${16 + k * 8} ${34 + k * 8}% ${42 + k * 9}%)`; g.fillRect(x * s, y * s, s, s); } for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '240,210,180' : '40,24,16'},${r() * 0.12})`; g.fillRect(r() * w, r() * w, 1 + r() * 12, 1 + r() * 5); } g.strokeStyle = 'rgba(60,44,34,.8)'; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(4, 4); place(scene, new THREE.PlaneGeometry(110, 110).rotateX(-Math.PI / 2), std({ map: tiles, bumpMap: tiles, bumpScale: 1, roughness: 0.75 }), [0, 0, 14], [0, 0, 0], false);
  const plaster = canvasTexture(1024, 256, (g, w, h) => { g.fillStyle = '#dcc7a2'; g.fillRect(0, 0, w, h); const r = seeded(6); for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${r() > 0.6 ? '255,240,214' : '92,66,42'},${r() * 0.1})`; g.fillRect(r() * w, r() * h, 4 + r() * 90, 4 + r() * 60); } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,46,34,${r() * 0.2})`; g.fillRect(r() * w, 0, 2 + r() * 8, r() * h * 0.7); } });
  place(scene, box(120, 9, 2, 0.2), std({ map: plaster, bumpMap: plaster, bumpScale: 1.5 }), [0, 4.5, -27], [0, 0, 0], false); place(scene, box(121, 0.8, 3, 0.2), std({ color: '#cbb48d' }), [0, 9.2, -27], [0, 0, 0], false) /* the sun clears the wall */;
  const tank = []; tank.push([cyl(5.4, 5.6, 11, 40).translate(31, 14.6, -20), '#1b1c1e'], [new THREE.SphereGeometry(5.4, 32, 10, 0, 6.3, 0, 1.57).scale(1, 0.28, 1).translate(31, 20.1, -20), '#1b1c1e'], [cyl(1.5, 1.6, 0.7).translate(31, 21.7, -20), '#26282b'], [box(13, 9, 13, 0.2).translate(31, 4.5, -20), '#bfa67f']); for (let i = 0; i < 5; i++) tank.push([new THREE.TorusGeometry(5.52, 0.16, 6, 44).rotateX(Math.PI / 2).translate(31, 10.4 + i * 2.1, -20), '#232528']); tank.push([tube([[26, 10, -15], [25.4, 6, -14.6], [25.4, 0.4, -14.6]], 0.22, 14, 8), '#8f989c']); place(scene, merge(tank), std({ vertexColors: true, roughness: 0.55 }));
  const line = [[tube([[5, 17.5, -21], [15, 16.4, -19], [25, 17.4, -17]], 0.05, 24, 5), '#4a4a4a'], [cyl(0.2, 0.24, 17.6, 10).translate(5, 8.8, -21), '#7d858a']]; const cloth = [], winds = [];
  [[7.6, 3.4, 6.4, '#f1ebdd'], [12.2, 4.2, 5.2, '#2f6f86'], [17.2, 3, 7.2, '#d8892b'], [21.4, 3.2, 4.6, '#b23a2a']].forEach(([x, w, h, c]) => { const m = std({ color: c, side: THREE.DoubleSide, roughness: 0.95 }); winds.push(flutter(m, '(0.5 - uv.y + .5) * (1. - uv.y)', 0.5)); const k = (x - 5) / 20, y = 17.45 - Math.sin(k * Math.PI) * 1.02; cloth.push(place(scene, new THREE.PlaneGeometry(w, h, 14, 14), m, [x, y - h / 2, -21 + k * 4], [0, 0.18, 0])); for (const s of [-1, 1]) line.push([box(0.14, 0.5, 0.2, 0.03, 1).translate(x + s * (w / 2 - 0.3), y + 0.1, -21 + k * 4), '#c9984e']); }); place(scene, merge(line), std({ vertexColors: true }));
  const pots = [], leaves = []; [[-14, -23, 2.3, 4.4], [-20, -22, 1.9, 6], [-26.5, -23, 2.6, 5], [17, -9, 2, 4.6], [-9, -24, 1.6, 3]].forEach(([x, z, r, h], i) => { pots.push([cyl(r, r * 0.72, r * 1.7, 28).translate(x, r * 0.85, z), ['#a5522d', '#b9653a', '#8f4526'][i % 3]], [cyl(r * 1.1, r * 1.06, 0.5, 28).translate(x, r * 1.7, z), '#b9653a'], [cyl(r * 0.94, r * 0.94, 0.1, 20).translate(x, r * 1.92, z), '#3b2a1c']); leaves.push({ at: [x, r * 1.8 + h * 0.52, z], size: [r * 1.5, h * 0.6, r * 1.5], n: high ? 60 : 26, card: 1.8 }); });
  const town = [['#e2c79b', 21], ['#d9b08c', 22], ['#e9dcc0', 23], ['#c8b9a6', 24], ['#dfa77c', 25]].map(([c, s]) => facade({ wall: c, seed: s, cols: 5, rows: 4, lit: 0.06 })), far = [];
  for (let i = 0; i < 24; i++) { const z = -90 - rnd() * 420, x = (rnd() - 0.5) * (240 - z * 0.7), h = 34 + rnd() * 46, w = 40 + rnd() * 50; place(scene, new THREE.BoxGeometry(w, h, 40), std({ map: town[i % 5] }), [x, h / 2 - 48, z], [0, (rnd() - 0.5) * 0.5, 0], false); if (i % 2) far.push([cyl(4, 4, 7, 14).translate(x + 6, h - 44, z), '#1d1f22'], [box(12, 5, 10, 0.1, 1).translate(x - 8, h - 46, z), '#d3bd98']); }
  place(scene, merge(far), std({ vertexColors: true }), [0, 0, 0], [0, 0, 0], false);
  const woods = []; for (let i = 0; i < 30; i++) { const z = -70 - rnd() * 300; woods.push({ at: [(rnd() - 0.5) * (220 - z * 0.7), -22 + rnd() * 10, z], size: [17, 11, 14], n: high ? 34 : 14, card: 11 }); } const grove = foliage(woods, { seed: 8, shadow: false }); scene.add(grove.mesh);
  place(scene, new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), std({ color: '#8a7f55' }), [0, -48, -900], [0, 0, 0], false);

  // The desk and the chair.
  const wood = canvasTexture(1024, 512, (g, w, h) => { const r = seeded(11); g.fillStyle = '#8a5a34'; g.fillRect(0, 0, w, h); for (let p = 0; p < 5; p++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,190,120' : '40,18,6'},.08)`; g.fillRect(0, p * h / 5, w, h / 5); } for (let i = 0; i < 520; i++) { const y = r() * h; g.strokeStyle = `rgba(${r() > 0.55 ? '222,164,104' : '58,30,12'},${r() * 0.26})`; g.lineWidth = 0.5 + r() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 14, w * 0.7, y + (r() - 0.5) * 14, w, y + (r() - 0.5) * 6); g.stroke(); } g.fillStyle = 'rgba(30,14,5,.75)'; for (let p = 1; p < 5; p++) g.fillRect(0, p * h / 5 - 1.5, w, 3); g.strokeStyle = 'rgba(40,18,6,.28)'; g.lineWidth = 5; g.beginPath(); g.arc(760, 330, 40, 0.4, 5.9); g.stroke(); });
  const woodM = new THREE.MeshPhysicalMaterial({ map: wood, bumpMap: wood, bumpScale: 1.2, roughness: 0.5, clearcoat: 0.18, clearcoatRoughness: 0.5 }); place(scene, box(15, 0.42, 7.6, 0.08), woodM, [0, TOP - 0.21, 0]);
  const frame = []; for (const x of [-6.9, 6.9]) for (const z of [-3.2, 3.2]) frame.push([box(0.55, TOP - 0.4, 0.55, 0.05).translate(x, (TOP - 0.4) / 2, z), '#6b4224']); frame.push([box(13.6, 0.9, 0.24).translate(0, TOP - 0.86, 3.25), '#744829'], [box(13.6, 0.9, 0.24).translate(0, TOP - 0.86, -3.25), '#744829'], [box(0.24, 0.9, 6.2).translate(-6.9, TOP - 0.86, 0), '#744829'], [box(0.24, 0.9, 6.2).translate(6.9, TOP - 0.86, 0), '#744829']);
  const cx = -1.4, cz = 7.2; for (const s of [-1, 1]) { frame.push([box(0.36, 9.6, 0.4).rotateX(0.1).translate(cx + 1.9 * s, 4.7, cz + 2.4), '#4d2f1b'], [box(0.36, 4.5, 0.36).translate(cx + 1.9 * s, 2.25, cz - 1.6), '#4d2f1b'], [box(0.26, 0.26, 3.8).translate(cx + 1.9 * s, 1.7, cz + 0.3), '#4d2f1b']); } frame.push([box(4.4, 0.36, 4.5, 0.14).translate(cx, 4.6, cz + 0.3), '#6a4023']); for (let i = 0; i < 3; i++) frame.push([box(3.6, 0.62, 0.2, 0.08).rotateX(0.1).translate(cx, 6.4 + i * 1.15, cz + 2.58 + i * 0.11), '#6a4023']); place(scene, merge(frame), std({ vertexColors: true, roughness: 0.6 }));

  // The laptop.
  const lap = new THREE.Group(); lap.position.set(0.5, TOP, 0.25); lap.rotation.y = -0.06; scene.add(lap);
  const alu = new THREE.MeshPhysicalMaterial({ color: '#b9bbbd', metalness: 0.9, roughness: 0.36 }), black = new THREE.MeshPhysicalMaterial({ color: '#121315', roughness: 0.5, clearcoat: 0.2 });
  place(lap, box(3.4, 0.13, 2.36, 0.06, 3), alu, [0, 0.08, 0]); place(lap, box(3.02, 0.02, 1.16, 0.01), black, [0, 0.142, -0.34]); place(lap, box(1.24, 0.012, 0.74, 0.01), new THREE.MeshPhysicalMaterial({ color: '#a9abad', metalness: 0.9, roughness: 0.25 }), [0, 0.146, 0.72]);
  const keyN = 14 * 5, keys = new THREE.InstancedMesh(box(0.186, 0.05, 0.186, 0.02), new THREE.MeshStandardMaterial({ color: '#24262a', roughness: 0.6 }), keyN + 1), m4 = new THREE.Matrix4(); for (let i = 0; i < keyN; i++) keys.setMatrixAt(i, m4.makeTranslation(-1.38 + (i % 14) * 0.212, 0.165, -0.78 + Math.floor(i / 14) * 0.212)); keys.setMatrixAt(keyN, m4.makeScale(5.6, 1, 1).setPosition(0, 0.165, 0.27)); keys.castShadow = true; lap.add(keys);
  const lid = new THREE.Group(); lid.position.set(0, 0.14, -1.16); lid.rotation.x = -0.27; lap.add(lid); place(lid, box(3.4, 2.24, 0.08, 0.05, 3), alu, [0, 1.12, -0.04]); place(lid, box(3.32, 2.16, 0.012, 0.006), black, [0, 1.12, 0.004]);
  let step = 0, mode = 0; const app = canvasTexture(W, H, (g) => drawApp(g, step, mode)); app.anisotropy = 16;
  const SW = 3.14, SH = SW * H / W, screen = place(lid, new THREE.PlaneGeometry(SW, SH), new THREE.MeshPhysicalMaterial({ color: '#000', emissive: '#fff', emissiveMap: app, emissiveIntensity: 0.95, roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.12, envMapIntensity: 0.5 }), [0, 1.13, 0.013], [0, 0, 0], false);
  const spot = (x, y) => new THREE.Vector3((x / W - 0.5) * SW, (0.5 - y / H) * SH, 0.03), button = spot(BUTTON.x - 80 + BUTTON.w / 2, BUTTON.y);
  const cursor = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0, -0.17], [0.042, -0.134], [0.07, -0.19], [0.098, -0.176], [0.072, -0.122], [0.122, -0.12]].map((p) => new THREE.Vector2(...p)))), new THREE.MeshBasicMaterial({ color: '#111', transparent: true })), halo = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: '#d9531e', transparent: true, depthWrite: false })); halo.position.copy(button); screen.add(cursor, halo);

  // Things on the desk.
  const steel = new THREE.MeshPhysicalMaterial({ color: '#d5d8da', metalness: 1, roughness: 0.2 }), mug = new THREE.Vector3(3.7, TOP, 0.7), profile = [[0, 0], [0.4, 0], [0.42, 0.06], [0.36, 0.2], [0.42, 1], [0.5, 1.12], [0.49, 1.14], [0.4, 1.02], [0.35, 0.3], [0, 0.26]].map((p) => new THREE.Vector2(...p));
  place(scene, new THREE.LatheGeometry(profile, 44), steel, mug.toArray()); place(scene, new THREE.LatheGeometry([[0, 0], [0.62, 0], [0.74, 0.2], [0.76, 0.2], [0.65, -0.03], [0, -0.03]].map((p) => new THREE.Vector2(...p)), 44), steel, [mug.x, TOP + 0.03, mug.z]); place(scene, new THREE.CircleGeometry(0.4, 32).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#5b3216', roughness: 0.25, clearcoat: 0.6 }), [mug.x, TOP + 0.98, mug.z], [0, 0, 0], false);
  const steamU = { time: { value: 0 }, tint: { value: new THREE.Color() } }, steam = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.7), new THREE.ShaderMaterial({ uniforms: steamU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float time; uniform vec3 tint; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 u = vUv; u.x += (n(vec2(u.y * 2.2 - time * .5, 3.)) - .5) * .5 * u.y; float a = n(vec2(u.x * 5., u.y * 3. - time * .75)) * n(vec2(u.x * 9. + 4., u.y * 4. - time * 1.1)); a = smoothstep(.12, .6, a) * exp(-pow((u.x - .5) * (5.2 - 2.4 * u.y), 2.)) * smoothstep(0., .12, u.y) * smoothstep(1., .35, u.y); gl_FragColor = vec4(tint, a * .62); }` })); steam.position.set(mug.x, TOP + 2.35, mug.z); scene.add(steam);
  const paperTex = canvasTexture(512, 700, (g, w, h) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a2a'; g.font = '700 34px Arial'; g.fillText('Akash Saladi', 44, 74); for (let i = 0; i < 30; i++) { g.fillStyle = i % 7 ? 'rgba(60,60,60,.42)' : 'rgba(30,30,30,.8)'; g.fillRect(44, 104 + i * 18, i % 7 ? 300 + (i * 53) % 120 : 130, i % 7 ? 5 : 8); } });
  const paperM = std({ map: paperTex, side: THREE.DoubleSide, roughness: 0.9 }); winds.push(flutter(paperM, 'smoothstep(.35, 1., uv.y) * smoothstep(.2, 1., uv.x)', 0.16));
  const sheets = [[-3.5, 0.4, 0.24], [-3.75, 0.1, -0.1], [-3.3, 0.7, 0.42]].map(([x, z, r], i) => place(scene, new THREE.PlaneGeometry(2.1, 2.97, 10, 12).rotateX(-Math.PI / 2 * 0.999), paperM, [x, TOP + 0.02 + i * 0.012, z], [0, r, 0])); sheets.forEach((s) => { s.geometry.attributes.position.needsUpdate = true; });
  place(scene, new THREE.IcosahedronGeometry(0.38, 3).scale(1.3, 0.62, 1), std({ color: '#8b8378', roughness: 0.95 }), [-3.8, TOP + 0.2, -0.3]);
  const small = []; small.push([box(2.1, 0.2, 2.9, 0.05).rotateY(-0.22).translate(-5.8, TOP + 0.1, -1.3), '#23405c'], [box(2.02, 0.13, 2.84, 0.02).rotateY(-0.22).translate(-5.77, TOP + 0.11, -1.27), '#efe8d8'], [cyl(0.055, 0.055, 1.5, 12).rotateZ(Math.PI / 2).rotateY(0.5).translate(-5.6, TOP + 0.26, -1.1), '#c0391f'], [cyl(0.03, 0.055, 0.14, 12).rotateZ(Math.PI / 2).rotateY(0.5).translate(-4.86, TOP + 0.26, -1.5), '#e3c08a'], [box(0.76, 0.08, 1.55, 0.07).rotateY(0.32).translate(5, TOP + 0.05, 1.5), '#17181b'], [box(1.9, 0.06, 0.8, 0.03).rotateY(-0.5).translate(5.6, TOP + 0.06, -1.6), '#0c5a63'], [box(0.42, 0.12, 0.42, 0.02).rotateY(-0.5).translate(6, TOP + 0.13, -1.4), '#c8cbcd'], [box(0.36, 0.13, 0.34, 0.02).rotateY(-0.5).translate(4.8, TOP + 0.13, -2), '#c8cbcd']);
  ['#b3261e', '#d8a21b', '#2a6fc0', '#1c1c1e'].forEach((c, i) => small.push([tube([[5.2 + i * 0.13, TOP + 0.1, -1.5], [5 + i * 0.1, TOP + 0.75 - i * 0.1, -2.1 - i * 0.12], [5.9 + i * 0.14, TOP + 0.4, -2.9], [6.6, TOP + 0.05, -2.6 + i * 0.13]], 0.035, 26, 6), c])); small.push([cyl(0.78, 0.56, 1.24, 32).translate(-1.9, TOP + 0.62, -2.5), '#b4633a'], [cyl(0.86, 0.84, 0.24, 32).translate(-1.9, TOP + 1.2, -2.5), '#c06d42'], [cyl(0.72, 0.72, 0.06, 24).translate(-1.9, TOP + 1.28, -2.5), '#35251a']); place(scene, merge(small), std({ vertexColors: true, roughness: 0.55 }));
  leaves.push({ at: [-1.9, TOP + 2.35, -2.5], size: [0.95, 1, 0.95], n: high ? 60 : 30, card: 0.85 }); const plants = foliage(leaves, { seed: 12 }); scene.add(plants.mesh); place(scene, merge(pots), std({ vertexColors: true, roughness: 0.85 }));
  const dp = new Float32Array(90 * 3).map((_, i) => (rnd() - 0.5) * [26, 12, 20][i % 3]), dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ map: softDot(), size: 0.09, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); dust.position.set(0, 12, -2); scene.add(dust);

  // The sheet that becomes a paper plane.
  const dart = place(scene, planeShape(), std({ color: '#fbf6ea', side: THREE.DoubleSide, roughness: 0.9 })); dart.visible = false;
  const path = new THREE.CatmullRomCurve3([[-3.4, 7.8, 0.6], [-3, 9.6, 0.4], [-0.8, 10.6, -3], [1.5, 11.2, -12], [-6, 14.5, -34], [-30, 24, -90], [-70, 40, -170]].map((p) => new THREE.Vector3(...p))), ahead = new THREE.Vector3();
  const anchors = { submit: new THREE.Vector3() }, move = shot([
    { at: 0.1, pos: [-2.4, 14.6, 25], look: [0.2, 9.6, -4], fov: 36 }, { at: 0.3, pos: [1.2, 12.2, 11.5], look: [0.4, 8.8, -1], fov: 34 }, { at: 0.46, pos: [1.9, 10.2, 6.3], look: [0.6, 8.6, -0.7], fov: 32 },
    { at: 0.66, pos: [1.3, 9.75, 5.5], look: [0.6, 8.5, -0.8], fov: 32 }, { at: 0.76, pos: [2.4, 10.1, 6], look: [1.1, 8.7, -1], fov: 33 }, { at: 0.92, pos: [3.6, 12.6, 9.5], look: [0, 11.6, -10], fov: 36 },
  ]);
  let clickAt = -99, now = 0, told = false, sent = true;
  return { scene, camera, anchors, bloom: { strength: 0.32, radius: 0.7, threshold: 0.98 }, exposure: 0.92,
    act(name) { if (name === 'submit' && step >= STEPS) { clickAt = now; sent = false; } },
    update({ t, hour, time, pointer, tall }) {
      now = time; sky.set(hour, time); sun.set(sky.light); const l = sky.light; scene.fog.color.copy(l.horizon).lerp(l.mid, 0.3); winds.forEach((w) => { w.value = time; }); plants.wind.value = grove.wind.value = time;
      const s = Math.round(clamp((t - 0.24) / 0.36) * STEPS), age = time - clickAt, m = age < 0.7 || age > 12 || age < 0 ? 0 : age < 0.95 ? 1 : 2;
      if (s !== step || m !== mode) { step = s; mode = m; app.redraw(); }
      if (step >= STEPS !== told) { told = !told; if (told) emit('ready'); else emit('waiting'); }
      const wait = step >= STEPS && !mode, k = age > 0 && age < 0.7 ? easeInOut(age / 0.7) : age < 0 || age > 2 ? 0 : 1; cursor.position.set(lerp(1.2, button.x + 0.02, k), lerp(-0.35, button.y, k), 0.05); cursor.material.opacity = age > 0 && age < 2 ? 1 : 0.001;
      const beat = (time * 0.6) % 1; halo.visible = wait && age > 0; halo.scale.set(0.36 + beat * 0.2, 0.12 + beat * 0.13, 1); halo.material.opacity = (1 - beat) * 0.7;
      // Fold, then fly off towards the sun.
      const fold = smooth(1.1, 1.8, age), fly = clamp((age - 1.7) / 5.2); const going = age > 1.1 && age < 7; sheets[2].visible = !(age > 1.1 && age < 12); dart.visible = going;
      if (going) { const f = fly * fly * (1.6 - 0.6 * fly); path.getPointAt(clamp(f, 0, 0.999), dart.position); path.getPointAt(clamp(f + 0.01), ahead); dart.lookAt(dart.position.x * 2 - ahead.x, dart.position.y * 2 - ahead.y, dart.position.z * 2 - ahead.z); dart.rotateZ(Math.sin(age * 2.4) * 0.22); dart.scale.set(lerp(1.4, 1, fold), lerp(0.05, 1, fold), 1).multiplyScalar(0.8 + fold * 0.2); }
      if (!sent && age > 1) { sent = true; emit('sent'); }
      steamU.time.value = time; steamU.tint.value.copy(l.sun).lerp(l.horizon, 0.4); steam.lookAt(camera.position.x, steam.position.y, camera.position.z); dust.material.color.copy(l.sun); dust.rotation.y = time * 0.02;
      move(camera, t); if (tall) camera.fov += 14; camera.position.x += pointer.x * 0.35; camera.position.y += pointer.y * 0.2;
      lap.updateMatrixWorld(); anchors.submit.copy(button).applyMatrix4(screen.matrixWorld);
    },
    dispose() { scene.environment.dispose(); disposeAll(scene); } };
}
