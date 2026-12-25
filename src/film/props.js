import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTexture, seeded } from './kit.js';

// Things more than one place needs: leaves, walls with windows, wood, and extruded bodies.

function leafCard(seed, colours, long) {
  return canvasTexture(256, 256, (g) => {
    const r = seeded(seed);
    for (let i = 0; i < 90; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 92, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, s = 11 + r() * 13;
      g.save(); g.translate(x, y); g.rotate(a + (r() - 0.5) * 2); g.fillStyle = colours[Math.floor(r() * colours.length)]; g.beginPath(); g.ellipse(0, 0, s, s * (long ? 0.24 : 0.46), 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,200,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.restore();
    }
  });
}

// Clumps of leaves as cards that all shade as if they sat on one round crown.
// crowns: [{ at: [x,y,z], size: [w,h,d], n, card }]. Returns one instanced mesh with .wind to feed time into.
export function foliage(crowns, { seed = 4, colours = ['#3d6b2a', '#4f8233', '#2f5522', '#658f3c'], long = false, card = 1.5, shadow = true } = {}) {
  const total = crowns.reduce((s, c) => s + c.n, 0), geo = new THREE.PlaneGeometry(1, 1), out = new Float32Array(total * 3), r = seeded(seed), o = new THREE.Object3D(), v = new THREE.Vector3();
  const wind = { value: 0 }, map = leafCard(seed, colours, long);
  const mat = new THREE.MeshLambertMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.wind = wind;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 away; uniform float wind;')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize(normalMatrix * away);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 seat = instanceMatrix[3].xyz; transformed.xy += vec2(sin(wind * 1.4 + seat.x * .7 + seat.y), cos(wind * 1.1 + seat.z)) * .045 * (position.y + .5);');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  const mesh = new THREE.InstancedMesh(geo, mat, total), tint = new THREE.Color(); let i = 0;
  for (const c of crowns) for (let k = 0; k < c.n; k++, i++) {
    v.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); const d = 0.55 + 0.45 * Math.sqrt(r());
    o.position.set(c.at[0] + v.x * d * c.size[0], c.at[1] + v.y * d * c.size[1], c.at[2] + v.z * d * c.size[2]); o.rotation.set(r() * 6.3, r() * 6.3, r() * 6.3); o.scale.setScalar((c.card || card) * (0.7 + r() * 0.6)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    v.y += 0.35; v.normalize().toArray(out, i * 3); mesh.setColorAt(i, tint.setScalar(0.55 + 0.45 * d * (0.6 + 0.4 * (v.y * 0.5 + 0.5)) + r() * 0.12));
  }
  geo.setAttribute('away', new THREE.InstancedBufferAttribute(out, 3)); mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.frustumCulled = false;
  return { mesh, wind };
}

// A shape seen from the side, given a width. `pinch` narrows it above a height, like the sides of a car.
export function hull(draw, width, { bevel = 0.05, pinch, steps = 3, curve = 10 } = {}) {
  const shape = new THREE.Shape(); draw(shape);
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: steps, curveSegments: curve, steps: 1 }).translate(0, 0, -(width / 2 - bevel));
  if (pinch) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > pinch[0]) p.setZ(i, p.getZ(i) * (1 - (y - pinch[0]) * pinch[1])); } }
  return toCreasedNormals(g, 0.7);
}

// Plaster wall with windows, some lit. Used flat on simple blocks a long way off.
export function facade({ cols = 6, rows = 5, wall = '#d9c7ab', glass = '#46545e', trim = '#efe6d5', lit = 0, seed = 1, stain = 0.25 }) {
  return canvasTexture(512, 512, (g, w, h) => {
    const r = seeded(seed); g.fillStyle = wall; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '60,48,36' : '255,250,240'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 20 + r() * 120, 10 + r() * 90); }
    const cw = w / cols, ch = h / rows;
    for (let y = 0; y < rows; y++) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y * ch, w, 4); g.fillStyle = trim; g.fillRect(0, y * ch + 4, w, 7);
      for (let x = 0; x < cols; x++) { if (r() < 0.1) continue; const X = x * cw + cw * 0.24, Y = y * ch + ch * 0.27, W = cw * 0.52, H = ch * 0.5; g.fillStyle = trim; g.fillRect(X - 5, Y - 5, W + 10, H + 10); g.fillStyle = r() < lit ? ['#ffd48a', '#ffe2ac', '#ffc46e'][Math.floor(r() * 3)] : glass; g.fillRect(X, Y, W, H); g.fillStyle = trim; g.fillRect(X + W / 2 - 2, Y, 4, H); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X - 8, Y - 13, W + 16, 7); g.fillStyle = `rgba(50,38,28,${stain * r()})`; g.fillRect(X + r() * W, Y + H + 5, 3 + r() * 5, ch * 0.2); } }
  });
}

// Mesh with shadows, placed and added in one go.
export const place = (to, geo, mat, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = cast; m.receiveShadow = true; to.add(m); return m; };
