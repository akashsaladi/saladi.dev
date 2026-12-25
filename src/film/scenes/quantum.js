import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createSky, createSun, skyNoise } from '../sky.js';
import { canvasTexture, clamp, disposeAll, lerp, merge, seeded, shot, smooth, softDot, tube } from '../kit.js';
import { facade, foliage, place } from '../props.js';

// The inside of a quantum computer on an open-air stage at dusk. One unit is ten centimetres.
// Plates get colder and smaller towards the bottom, and the chip hangs under the last one.
const box = (w, h, d, r = 0.05, s = 1) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
const PLATES = [[25.5, 5.4, 0.5], [21.6, 4.9, 0.42], [18, 4.3, 0.38], [14.9, 3.7, 0.36], [12.3, 3.1, 0.34]]; // height, radius, thickness
const CHIP = new THREE.Vector3(0, 8.35, 0), SHOTS = 1000;

// A round plate with a bevelled edge, drilled right through.
function plate(r, d, seed) {
  const s = new THREE.Shape().absarc(0, 0, r - 0.05, 0, Math.PI * 2), rnd = seeded(seed);
  const hole = (x, y, q) => { const p = new THREE.Path(); p.absarc(x, y, q, 0, Math.PI * 2, true); s.holes.push(p); };
  hole(0, 0, 0.42); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.26; hole(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.1 + rnd() * 0.1); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; hole(Math.cos(a) * (r - 0.36), Math.sin(a) * (r - 0.36), 0.07); }
  return new THREE.ExtrudeGeometry(s, { depth: d - 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 40 }).rotateX(Math.PI / 2).translate(0, d / 2 - 0.05, 0);
}

// Dusk with a few lit panels standing round the stage, for the gold to reflect.
function stageEnv(renderer) {
  const s = new THREE.Scene(), sky = createSky(); sky.set(18.55, 0); sky.stars.mesh.visible = sky.moon.mesh.visible = false; s.add(sky.mesh);
  const card = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  card('#ffdfb0', 7, 5, 16, 14, 5, 9); card('#ffb066', 5, 3, 20, -15, 3, -9); card('#7fa2ff', 3.4, 9, 9, -12, 9, 11); card('#fff3dd', 9, 1.2, 18, 3, 4, 17); card('#1b1410', 1, 60, 60, 0, -9, 0.01); card('#100c0a', 1, 7, 26, 9, 0, -14); card('#0c0a0c', 1, 8, 26, -3, 0, 18);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.012, 0.1, 200); pm.dispose(); disposeAll(s); return rt.texture;
}

export default async function create({ renderer, quality, emit }) {
  const high = quality === 'high', scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 3000), sky = createSky(), sun = createSun({ size: 20, map: high ? 2048 : 1024, at: new THREE.Vector3(0, 12, 0) });
  skyNoise(); scene.environment = stageEnv(renderer); scene.environmentIntensity = 0.34; scene.fog = new THREE.Fog('#fff', 60, 760); scene.add(sky.mesh, sun.group);
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, ...o }), rnd = seeded(31);

  // ---- the machine ----
  const turned = canvasTexture(512, 512, (g, w) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); const r = seeded(3); for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.16})`; g.lineWidth = 0.5 + r() * 1.5; g.beginPath(); g.arc(0, 0, r() * w * 0.7, 0, 7); g.stroke(); } g.setTransform(1, 0, 0, 1, 0, 0); }); turned.colorSpace = THREE.NoColorSpace; turned.wrapS = turned.wrapT = THREE.RepeatWrapping; turned.repeat.set(0.1, 0.1); turned.offset.set(0.5, 0.5);
  const gold = new THREE.MeshPhysicalMaterial({ color: '#eab25c', metalness: 1, roughness: 0.34, roughnessMap: turned, envMapIntensity: 2.1, clearcoat: 0.25, clearcoatRoughness: 0.2 }), brass = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 0.27, envMapIntensity: 1.7 });
  const body = new THREE.Group(); scene.add(body);
  PLATES.forEach(([y, r, d], i) => place(body, plate(r, d, i + 1), gold, [0, y, 0]));
  const metal = [], G = '#e8ab54', C = '#b9572a', S = '#a9adb2', add = (g, c) => metal.push([g, c]);
  PLATES.forEach(([y, r], i) => { if (i === PLATES.length - 1) return; const [y2, r2] = PLATES[i + 1], q = r2 - 0.75, n = i < 2 ? 4 : 3;
    for (let k = 0; k < n; k++) { const a = k / n * 6.283 + i * 0.5 + 0.4, x = Math.cos(a) * q, z = Math.sin(a) * q; add(cyl(0.13, 0.13, y - y2, 14).translate(x, (y + y2) / 2, z), S); for (const e of [y - 0.34, y2 + 0.36]) add(cyl(0.25, 0.25, 0.22, 6).translate(x, e, z), G); add(cyl(0.2, 0.2, 0.5, 14).translate(x, (y + y2) / 2, z), G); }
    // Exchanger coils and boxes between the plates.
    if (i < 3) { const pts = []; for (let k = 0; k <= 90; k++) { const a = k / 90 * 6.283 * 5; pts.push([Math.cos(a) * 0.62 + (i - 1) * 0.5, y2 + 0.6 + k / 90 * (y - y2 - 1.3), Math.sin(a) * 0.62 - 0.4]); } add(tube(pts, 0.085, high ? 190 : 90, 7), C); }
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283 + i + 1.3; add(box(0.8, 0.42, 0.55, 0.05).rotateY(-a).translate(Math.cos(a) * r2 * 0.5, y2 + 0.4, Math.sin(a) * r2 * 0.5), k % 2 ? G : C); }
  });
  const nuts = new THREE.InstancedMesh(cyl(0.12, 0.12, 0.11, 6), brass, PLATES.length * 48), one = new Float32Array(38 * 3 * 3); nuts.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nuts.geometry.attributes.position.count * 3).fill(0.82), 3)); one.fill(1);
  const m4 = new THREE.Matrix4(); let ni = 0; PLATES.forEach(([y, r, d]) => { for (let k = 0; k < 24; k++) for (const s of [-1, 1]) { const a = k / 24 * 6.283; nuts.setMatrixAt(ni++, m4.makeRotationY(a).setPosition(Math.cos(a) * (r - 0.36), y + s * (d / 2 + 0.05), Math.sin(a) * (r - 0.36))); } }); body.add(nuts);

  // Cables: bundles that drop from plate to plate with a loop in each, through small connectors.
  const runs = [], cables = []; const lanes = high ? 26 : 14;
  for (let k = 0; k < lanes; k++) {
    const a = k / lanes * 6.283 + 0.1, pts = []; let last;
    PLATES.forEach(([y, r], i) => { const q = r * 0.79, x = Math.cos(a) * q, z = Math.sin(a) * q; if (last) { const [lx, ly, lz] = last, gap = ly - y, out = 1.2 + 0.09 * (k % 3), tw = 0.1 * (k % 2 ? 1 : -1), bend = (t, o) => { const ang = a + tw * Math.sin(t * 3.14), rr = lerp(Math.hypot(lx, lz), q, t) + o; return [Math.cos(ang) * rr, ly - gap * t, Math.sin(ang) * rr]; }; pts.push(bend(0.2, 0), bend(0.4, 0.62 * out), bend(0.55, 0.78 * out), bend(0.7, 0.2), bend(0.85, 0)); } pts.push([x, y, z]); last = [x, y, z];
      add(cyl(0.12, 0.12, 0.7, 10).translate(x, y - 0.5, z), k % 4 ? S : G); add(cyl(0.15, 0.15, 0.24, 6).translate(x, y + 0.34, z), G); if (i > 0 && i < 4) add(cyl(0.17, 0.17, 0.66, 12).translate(x, y - 1.05, z), k % 2 ? G : S); });
    const e = PLATES.at(-1), q = e[1] * 0.79, end = [Math.cos(a) * 0.85, 9.05, Math.sin(a) * 0.85]; pts.push([Math.cos(a) * q, e[0] - 1.1, Math.sin(a) * q], [Math.cos(a) * q * 0.86, 10.2, Math.sin(a) * q * 0.86], [Math.cos(a) * 1.35, 9.5, Math.sin(a) * 1.35], end);
    const g = tube(pts, 0.062, high ? 150 : 80, high ? 7 : 5), n = g.attributes.position.count, along = new Float32Array(n).fill(k * 0.137 % 1); g.setAttribute('lane', new THREE.BufferAttribute(along, 1)); cables.push(g); runs.push(k);
  }
  const cu = { pulse: { value: 0 }, hot: { value: 0 }, time: { value: 0 } }, cableM = new THREE.MeshPhysicalMaterial({ color: '#cf9750', metalness: 1, roughness: 0.3, envMapIntensity: 1.7 });
  cableM.onBeforeCompile = (s) => { Object.assign(s.uniforms, cu); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lane; varying float vLane, vAlong;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLane = lane; vAlong = uv.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float pulse, hot, time; varying float vLane, vAlong;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float idle = fract(time * .11 + vLane * 7.3) * 1.4 - .1, a = vAlong - idle, b = vAlong - pulse * 1.2 + vLane * .12;
      totalEmissiveRadiance += vec3(.35, .55, 1.) * exp(-a * a * 9000.) * 1.6 + vec3(.55, .75, 1.) * exp(-b * b * 1600.) * hot * 7.;`); };
  const keepLane = mergeKeeping(cables); place(body, keepLane, cableM);

  // Shield, cold finger and the chip in its package.
  add(cyl(0.52, 0.52, 2.5, 28).translate(0, 10.9, 0), G); add(cyl(1.75, 1.75, 0.2, 48).translate(0, 9.5, 0), G); add(cyl(0.9, 1.5, 0.3, 40).translate(0, 9.72, 0), C); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; add(cyl(0.09, 0.09, 1, 10).translate(Math.cos(a) * 1.5, 9, Math.sin(a) * 1.5), S); }
  place(body, merge(metal), brass);
  const chipTex = (lit) => (g, w) => { const c = w / 2; g.fillStyle = '#c9954a'; g.fillRect(0, 0, w, w); g.fillStyle = '#10182c'; g.fillRect(w * 0.13, w * 0.13, w * 0.74, w * 0.74); const r = seeded(5); g.lineWidth = 3;
    for (let k = 0; k < 8; k++) { const x = w * (0.23 + (k % 4) * 0.18), y = w * (k < 4 ? 0.37 : 0.63), up = k < 4 ? -1 : 1; g.strokeStyle = '#8fb3e8'; g.beginPath(); g.moveTo(x, w * (k < 4 ? 0.14 : 0.86)); for (let j = 0; j < 6; j++) { const yy = y + up * (w * 0.19 - j * w * 0.021); g.lineTo(x + (j % 2 ? -1 : 1) * w * 0.032, yy); g.lineTo(x + (j % 2 ? -1 : 1) * w * 0.032, yy - up * w * 0.012); } g.lineTo(x, y); g.stroke(); const on = lit[k] || 0; g.fillStyle = on ? '#fff' : '#a9c6f2'; if (on) { g.shadowColor = '#9fc4ff'; g.shadowBlur = 40; } g.fillRect(x - w * 0.034, y - w * 0.034, w * 0.028, w * 0.068); g.fillRect(x + w * 0.006, y - w * 0.034, w * 0.028, w * 0.068); g.shadowBlur = 0; g.strokeStyle = '#6f95cf'; if (k % 4 < 3) { g.beginPath(); g.moveTo(x + w * 0.036, y); g.lineTo(x + w * 0.144, y); g.stroke(); } if (k < 4) { g.beginPath(); g.moveTo(x, y + w * 0.036); g.lineTo(x, w * 0.594); g.stroke(); } }
    for (let i = 0; i < 44; i++) for (const s of [0, 1]) { g.fillStyle = '#ffe2a8'; g.fillRect(w * (0.14 + i * 0.0166), s ? w * 0.89 : w * 0.085, 5, w * 0.03); g.fillRect(s ? w * 0.89 : w * 0.085, w * (0.14 + i * 0.0166), w * 0.03, 5); } void c; void r; };
  const face = canvasTexture(1024, 1024, chipTex([])), chip = new THREE.Group(); chip.position.copy(CHIP); chip.rotation.x = 0.0; body.add(chip);
  place(chip, box(2.5, 0.34, 2.5, 0.08, 2), gold); // package, its open side down and tilted to the lens
  const faceM = new THREE.MeshPhysicalMaterial({ map: face, emissiveMap: face, emissive: '#8fb0ff', emissiveIntensity: 0.16, roughness: 0.3, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9 });
  place(chip, new THREE.PlaneGeometry(2.1, 2.1).rotateX(Math.PI / 2), faceM, [0, -0.175, 0], [0, 0, 0], false); for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) place(chip, cyl(0.08, 0.08, 0.06, 6), brassLike(), [x, -0.19, z]);

  // Counts drawn as beads: 00 on the left, 11 on the right.
  const beadN = 200, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.72, 0.95, 1.5) }), beadN); beads.frustumCulled = false; beads.visible = false; scene.add(beads);

  // ---- the stage and the lawn ----
  const black = std({ color: '#16171a', roughness: 0.5, metalness: 0.4 }), planks = canvasTexture(1024, 512, (g, w, h) => { const r = seeded(9); for (let i = 0; i < 14; i++) { g.fillStyle = `hsl(24 22% ${9 + r() * 5}%)`; g.fillRect(0, i * h / 14, w, h / 14 - 2); } for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '150,120,96' : '0,0,0'},${r() * 0.14})`; g.fillRect(r() * w, r() * h, 20 + r() * 160, 1); } });
  place(scene, box(44, 3.2, 26, 0.12), std({ color: '#1b1614' }), [0, 1.6, -3]); place(scene, new THREE.PlaneGeometry(43.6, 25.6).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: planks, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }), [0, 3.22, -3]);
  const rig = []; for (const x of [-9, 9]) for (const z of [-5.5, 3.5]) rig.push([box(0.55, 27, 0.55, 0.05).translate(x, 16.6, z), '#16171a']); for (const z of [-5.5, 3.5]) rig.push([box(18.5, 0.6, 0.6, 0.05).translate(0, 29.9, z), '#16171a']); for (const x of [-9, 9, 0]) rig.push([box(0.6, 0.6, 9.6, 0.05).translate(x, 29.9, -1), '#16171a']); for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + 0.78; rig.push([cyl(0.1, 0.1, 4.2, 10).translate(Math.cos(a) * 4, 27.7, Math.sin(a) * 4), '#8d9298']); } for (const x of [-14, 14.5, -17]) rig.push([cyl(0.7, 0.7, 1.5, 20).rotateX(1.1).translate(x, 4.2, 4), '#101114'], [box(1.5, 0.16, 1.5).translate(x, 3.35, 4), '#101114']);
  rig.push([box(9, 0.4, 2, 0.08).translate(0, 2.2, 11), '#241d19'], [box(9, 0.4, 2, 0.08).translate(0, 1.1, 12.6), '#241d19']); place(scene, merge(rig), std({ vertexColors: true, roughness: 0.45, metalness: 0.5 }));
  const grass = canvasTexture(512, 512, (g, w) => { g.fillStyle = '#263a1c'; g.fillRect(0, 0, w, w); const r = seeded(4); for (let i = 0; i < 9000; i++) { g.strokeStyle = `hsla(${84 + r() * 30} ${30 + r() * 24}% ${14 + r() * 20}% / .6)`; const x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y - 4 - r() * 9); g.stroke(); } }); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(60, 60);
  place(scene, new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), std({ map: grass, roughness: 1 }), [0, 0, 0], [0, 0, 0], false);
  const chair = []; { const w = '#e8e4da'; chair.push([box(4, 0.24, 3.8, 0.1).translate(0, 4.4, 0), w], [box(3.7, 1.7, 0.22, 0.1).rotateX(0.16).translate(0, 7.6, 1.95), w]); for (const s of [-1, 1]) chair.push([tube([[1.85 * s, 0, -1.7], [1.85 * s, 4.4, 0.7], [1.8 * s, 8.5, 2.2]], 0.13, 10, 7), '#9ea3a6'], [tube([[1.85 * s, 0, 2.2], [1.85 * s, 4.3, -1.2]], 0.13, 6, 7), '#9ea3a6']); }
  const rows = high ? 4 : 2, cols = 10, seats = new THREE.InstancedMesh(merge(chair), std({ vertexColors: true, roughness: 0.55 }), rows * cols), o = new THREE.Object3D(); for (let i = 0; i < rows * cols; i++) { const c = i % cols; o.position.set((c < 5 ? -5 : 5) + (c - 4.5) * 5.2 + (rnd() - 0.5) * 0.5, 0, 26 + Math.floor(i / cols) * 9.5 + (rnd() - 0.5) * 0.7); o.rotation.y = (rnd() - 0.5) * 0.16; o.updateMatrix(); seats.setMatrixAt(i, o.matrix); } seats.castShadow = seats.receiveShadow = true; seats.frustumCulled = false; scene.add(seats);
  const hall = facade({ wall: '#7a6a5c', trim: '#a89680', glass: '#252a36', lit: 0.42, cols: 9, rows: 4, seed: 41 }), hallM = std({ map: hall, emissiveMap: hall, emissive: '#6b4a24', emissiveIntensity: 0.55 }); for (const [x, y, z, w, h, d] of [[-70, 22, -210, 130, 44, 40], [36, 30, -250, 90, 60, 40], [130, 18, -200, 100, 36, 40]]) place(scene, new THREE.BoxGeometry(w, h, d), hallM, [x, y, z], [0, 0, 0], false);
  const crowns = [], trunks = []; for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 19 + rnd() * 9, z = -88 - rnd() * 70, h = 22 + rnd() * 13; if (Math.abs(x) < 9) continue; crowns.push({ at: [x, h, z], size: [12, 8, 11], n: high ? 60 : 26, card: 7 }); trunks.push([cyl(0.7, 1, h, 8).translate(x, h / 2, z), '#2a211a']); } const trees = foliage(crowns, { seed: 15, shadow: false }); scene.add(trees.mesh); place(scene, merge(trunks), std({ vertexColors: true }), [0, 0, 0], [0, 0, 0], false);
  // Strings of warm bulbs over the lawn.
  const wire = [], spots = []; for (const [x0, z0, x1, z1] of [[-34, 6, -26, -46], [34, 6, 28, -46], [-26, -46, 28, -46], [-34, 6, -40, 60], [34, 6, 40, 60]]) { const at = (t) => [lerp(x0, x1, t), 21 - Math.sin(t * Math.PI) * 3.4, lerp(z0, z1, t)]; wire.push([tube(Array.from({ length: 11 }, (_, i) => at(i / 10)), 0.05, 26, 4), '#0d0d0f']); for (let i = 1; i < 14; i++) { const p = at(i / 14); spots.push([p[0], p[1] - 0.45, p[2]]); } for (const [x, z] of [[x0, z0], [x1, z1]]) wire.push([cyl(0.2, 0.24, 21, 8).translate(x, 10.5, z), '#17181a']); } place(scene, merge(wire), std({ vertexColors: true }), [0, 0, 0], [0, 0, 0], false);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.3, 1) }), spots.length); spots.forEach((p, i) => bulbs.setMatrixAt(i, m4.makeTranslation(...p))); scene.add(bulbs);

  // Stage light: cool from the left, warm from behind on the right. Beams and mist to show it.
  const cool = new THREE.SpotLight('#5f88ff', 620, 90, 0.5, 0.8, 1.7), warm = new THREE.SpotLight('#ff9a4a', 520, 90, 0.5, 0.8, 1.7), front = new THREE.PointLight('#ffd9a6', 60, 40, 1.8); cool.position.set(-22, 24, 16); warm.position.set(20, 20, -16); front.position.set(4, 7, 12); for (const l of [cool, warm]) { l.target.position.set(0, 15, 0); scene.add(l, l.target); } scene.add(front);
  const mistU = { time: { value: 0 }, noise: { value: skyNoise() }, tint: { value: new THREE.Color() } }, mist = new THREE.Mesh(new THREE.PlaneGeometry(190, 150).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: mistU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 v = modelViewMatrix * vec4(position, 1.); vD = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform sampler2D noise; uniform float time; uniform vec3 tint; varying vec2 vUv; varying float vD; void main(){ float a = texture2D(noise, vUv * 2.2 + vec2(time * .006, 0.)).g * texture2D(noise, vUv * 4.1 - vec2(time * .009, time * .004)).g; vec2 e = smoothstep(0., .25, vUv) * smoothstep(1., .75, vUv); gl_FragColor = vec4(tint, smoothstep(.12, .5, a) * e.x * e.y * .24 * smoothstep(3., 16., vD)); }' })); mist.position.set(0, 3.9, -8); scene.add(mist);
  const dp = new Float32Array(120 * 3).map((_, i) => (rnd() - 0.5) * [34, 26, 26][i % 3]), dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ map: softDot(), size: 0.12, color: '#cfdcff', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })); dust.position.y = 16; scene.add(dust);

  const anchors = { chip: new THREE.Vector3(1.4, 8.3, 1.2) }, move = shot([
    { at: 0.1, pos: [-3, 7.2, 58], look: [0, 14.5, 0], fov: 36 }, { at: 0.27, pos: [-6, 10, 32], look: [0, 16.6, 0], fov: 36 }, { at: 0.4, pos: [-9.6, 19.2, 13.4], look: [0, 18.4, 0], fov: 38 }, { at: 0.52, pos: [-3.4, 14.2, 12.4], look: [0.2, 13.4, 0], fov: 36 },
    { at: 0.64, pos: [2.4, 5.4, 8.4], look: [0.15, 8.75, 0], fov: 33 }, { at: 0.76, pos: [4.4, 5.6, 11], look: [0, 9.4, 0], fov: 35 }, { at: 0.92, pos: [9, 11, 40], look: [0, 16, 0], fov: 38 },
  ]);
  let runAt = -99, now = 0, told = 4, zeros = 0, lit = 0; const flips = new Uint8Array(SHOTS), sums = new Uint16Array(SHOTS + 1);
  return { scene, camera, anchors, bloom: { strength: 0.2, radius: 0.55, threshold: 1.15 }, exposure: 1,
    act(name) { if (name !== 'run') return; runAt = now; told = 0; for (let i = 0; i < SHOTS; i++) { flips[i] = Math.random() < 0.5 ? 0 : 1; sums[i + 1] = sums[i] + (flips[i] ? 0 : 1); } zeros = sums[SHOTS]; },
    update({ t, hour, time, pointer, tall }) {
      now = time; sky.set(hour, time); sun.set(sky.light); const l = sky.light; scene.fog.color.copy(l.horizon).lerp(l.mid, 0.55).multiplyScalar(0.8); cu.time.value = mistU.time.value = trees.wind.value = time; mistU.tint.value.copy(l.mid).lerp(l.horizon, 0.3);
      const age = time - runAt, on = age >= 0 && age < 11; cu.pulse.value = clamp(age / 1.3); cu.hot.value = on && age < 1.6 ? 1 : 0;
      const pair = on && age > 1.2 ? 1 : 0; if (pair !== lit) { lit = pair; face.redraw(chipTex(pair ? [0, 1, 1] : [])); } faceM.emissiveIntensity = pair ? 0.5 + 0.25 * Math.sin(time * 9) * (1 - smooth(1.2, 4, age)) : 0.16;
      const done = on ? smooth(1.4, 3, age) : 0, shots = Math.round(done * SHOTS); beads.visible = done > 0;
      if (beads.visible) { const a = sums[shots], out = 1 - smooth(10, 11, age); let i = 0; for (const [n, x] of [[a, -2.15], [shots - a, 2.15]]) for (let k = 0; k < beadN / 2; k++, i++) { const s = k < n / 8 ? out : 0; m4.makeScale(s, s, s).setPosition(x + ((k % 5) - 2) * 0.13, 7.3 + Math.floor(k / 5) * 0.13, 0.6); beads.setMatrixAt(i, m4); } beads.instanceMatrix.needsUpdate = true; }
      if (told < 4 && age > 1.4) { const stage = Math.floor(done * 4); if (stage > told) { told = stage; emit('counts', { zeros: told === 4 ? zeros : sums[shots], ones: told === 4 ? SHOTS - zeros : shots - sums[shots], shots: told === 4 ? SHOTS : shots }); } }
      dust.rotation.y = time * 0.01; body.rotation.y = Math.sin(time * 0.1) * 0.012; bulbs.material.color.setRGB(4, 2.3, 1).multiplyScalar(0.94 + 0.06 * Math.sin(time * 1.7));
      move(camera, t); if (tall) camera.fov += 15; camera.position.x += pointer.x * 0.5; camera.position.y += pointer.y * 0.25;
    },
    dispose() { scene.environment.dispose(); disposeAll(scene); } };
}

const brassLike = () => new THREE.MeshStandardMaterial({ color: '#e0a94f', metalness: 1, roughness: 0.3, envMapIntensity: 3 });

// Join tubes while keeping which lane each one is.
function mergeKeeping(list) {
  let nv = 0, ni = 0; list.forEach((g) => { nv += g.attributes.position.count; ni += g.index.count; });
  const out = new THREE.BufferGeometry(), idx = new Uint32Array(ni); let v = 0, k = 0;
  const all = { position: 3, normal: 3, uv: 2, lane: 1 }; for (const a in all) out.setAttribute(a, new THREE.BufferAttribute(new Float32Array(nv * all[a]), all[a]));
  for (const g of list) { for (const a in all) out.attributes[a].array.set(g.attributes[a].array, v * all[a]); for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.array[i] + v; v += g.attributes.position.count; g.dispose(); }
  out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
}
