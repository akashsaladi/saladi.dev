import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 4;
// Frame-rate independent follow.
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));

// Same numbers every visit.
export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// A camera move through keys: [{ at: 0..1, pos: [x,y,z], look: [x,y,z], fov }]. Passes through
// every key without stopping (Catmull-Rom on uneven times), like a camera on a crane.
export function shot(keys) {
  const chan = keys.map((k) => [...k.pos, ...k.look, k.fov ?? 40]);
  const at = keys.map((k) => k.at), n = keys.length, out = new Array(7);
  const slope = chan.map((_, i) => chan[0].map((__, c) => {
    if (i === 0 || i === n - 1) return 0;
    return (chan[i + 1][c] - chan[i - 1][c]) / (at[i + 1] - at[i - 1]);
  }));
  const target = new THREE.Vector3();
  return (camera, t) => {
    const x = clamp(t, at[0], at[n - 1]);
    let i = 0; while (i < n - 2 && x > at[i + 1]) i++;
    const h = at[i + 1] - at[i], u = (x - at[i]) / h, u2 = u * u, u3 = u2 * u;
    for (let c = 0; c < 7; c++) out[c] = (2 * u3 - 3 * u2 + 1) * chan[i][c] + (u3 - 2 * u2 + u) * h * slope[i][c] + (-2 * u3 + 3 * u2) * chan[i + 1][c] + (u3 - u2) * h * slope[i + 1][c];
    camera.position.set(out[0], out[1], out[2]);
    camera.lookAt(target.set(out[3], out[4], out[5]));
    camera.fov = out[6];
  };
}

// Text or drawing on a surface. draw(ctx, w, h) can be called again through .redraw().
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.redraw = (fn = draw) => { g.clearRect(0, 0, w, h); fn(g, w, h); tex.needsUpdate = true; };
  tex.redraw(); return tex;
}

export function disposeAll(root) {
  root.traverse((o) => {
    o.geometry?.dispose();
    [].concat(o.material || []).forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose(); });
  });
}

// Several shapes as one, each with its own colour: [[geometry, '#colour'], ...].
export function merge(parts) {
  const c = new THREE.Color();
  return mergeGeometries(parts.map(([g, colour]) => {
    const geo = g.index ? g.toNonIndexed() : g, n = geo.attributes.position.count, col = new Float32Array(n * 3);
    c.set(colour); for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
  }));
}

export const tube = (points, r, seg = 24, sides = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, sides);

// Four corners that close in on something. set(show 0..1, locked 0..1) and .size(w, h). Faces the camera.
export function brackets(colour = '#fff', weight = 0.02) {
  const u = { box: { value: new THREE.Vector2(1, 1) }, show: { value: 0 }, lock: { value: 0 }, tint: { value: new THREE.Color(colour) }, weight: { value: weight } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'uniform vec2 box; uniform float show, lock; varying vec2 vP; void main(){ vec2 b = box * mix(1.7, 1., show) * mix(1.12, 1., lock); vP = position.xy * b; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); c.xy += vP; gl_Position = projectionMatrix * c; vP = position.xy * b; }',
    fragmentShader: `uniform vec2 box; uniform vec3 tint; uniform float show, lock, weight; varying vec2 vP;
void main(){ vec2 b = box * mix(1.7, 1., show) * mix(1.12, 1., lock) * .5, d = b - abs(vP); float edge = min(d.x, d.y), far = max(d.x, d.y), len = min(b.x, b.y) * .42, aa = fwidth(edge);
  float line = (1. - smoothstep(weight, weight + aa, edge)) * step(far, len); gl_FragColor = vec4(tint, line * smoothstep(0., .5, show)); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); mesh.frustumCulled = false; mesh.renderOrder = 50;
  return { mesh, size(w, h) { u.box.value.set(w, h); return this; }, set(show, lock = 0) { u.show.value = show; u.lock.value = lock; mesh.visible = show > 0.01; } };
}

// A soft round grain, for dust, mist and lights far out of focus.
export const softDot = () => canvasTexture(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
