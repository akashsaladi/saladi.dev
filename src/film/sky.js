import * as THREE from 'three';
import { clamp, lerp } from './kit.js';

// Everything about the light at a given hour. Every chapter takes its sun, colours and fog from
// here, which is what lets the camera cut from one place to the next through the sky.
const KEYS = [
  // hour, zenith, middle, horizon, sun colour, sun strength, ambient, sun direction, stars
  [5.5, '#13203f', '#5a5f8c', '#e79a74', '#ff9a5c', 1.4, 0.5, [0.24, 0.02, -1], 0.35],
  [6.4, '#2b4a80', '#8f9cc0', '#ffc391', '#ffb679', 2.6, 0.7, [0.3, 0.13, -1], 0.02],
  [8, '#2f67ad', '#86b0d8', '#e6dccb', '#ffe0b4', 3.4, 0.9, [0.75, 0.42, -0.75], 0],
  [12, '#2064b8', '#69a5dc', '#cfe2ee', '#fff4e2', 4, 1, [0.55, 1, 0.35], 0],
  [15.5, '#2c68b0', '#86b2d8', '#ecdfc6', '#ffe3b5', 3.6, 0.95, [-0.75, 0.55, 0.1], 0],
  [17.4, '#33568f', '#b79fae', '#ffb36b', '#ffa553', 3, 0.75, [-0.85, 0.2, -0.6], 0],
  [18.4, '#1a2a56', '#6b5a86', '#f0825a', '#ff7a45', 1.1, 0.5, [-0.6, 0.015, -0.9], 0.12],
  [19.3, '#0a1230', '#22305f', '#5d5a80', '#8fa6e0', 0.5, 0.32, [0.5, 0.6, -0.5], 0.7],
  [21, '#04070f', '#0a1430', '#16264a', '#9db4ea', 0.45, 0.22, [0.4, 0.75, -0.45], 1],
  [24, '#02040a', '#070e22', '#101c3a', '#9db4ea', 0.4, 0.2, [0.1, 0.8, -0.5], 1],
].map((k) => ({ h: k[0], zenith: new THREE.Color(k[1]), mid: new THREE.Color(k[2]), horizon: new THREE.Color(k[3]), sun: new THREE.Color(k[4]), power: k[5], ambient: k[6], dir: new THREE.Vector3(...k[7]).normalize(), stars: k[8] }));

export function lightAt(hour, out = { zenith: new THREE.Color(), mid: new THREE.Color(), horizon: new THREE.Color(), sun: new THREE.Color(), dir: new THREE.Vector3() }) {
  const h = clamp(hour, KEYS[0].h, KEYS.at(-1).h);
  let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1].h) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = (h - a.h) / (b.h - a.h);
  for (const c of ['zenith', 'mid', 'horizon', 'sun']) out[c].lerpColors(a[c], b[c], t);
  out.dir.lerpVectors(a.dir, b.dir, t).normalize();
  out.power = lerp(a.power, b.power, t); out.ambient = lerp(a.ambient, b.ambient, t); out.stars = lerp(a.stars, b.stars, t);
  return out;
}

const vert = `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`;
const frag = `
varying vec3 vDir; uniform vec3 zenith, mid, horizon, sun, dir; uniform float time, stars, clouds, low;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
void main(){
  vec3 d = normalize(vDir); float y = max(d.y, 0.);
  vec3 c = mix(horizon, mid, smoothstep(0., .28, y)); c = mix(c, zenith, smoothstep(.2, .85, y));
  float s = max(dot(d, dir), 0.);
  c += sun * (pow(s, 900.) * 6. + pow(s, 60.) * .35 + pow(s, 7.) * .16) * (1. - stars * .75);
  if (d.y > .02 && clouds > 0.) {
    vec2 p = d.xz / (d.y + .16) * 1.15 + time * .006;
    float n = fbm(p + fbm(p * 1.7) * .6), m = smoothstep(.5, .86, n) * smoothstep(.02, .22, d.y) * clouds;
    vec3 lit = mix(mid * .92 + .06, sun * .55 + horizon * .55, .35 + .65 * pow(s, 2.));
    c = mix(c, lit, m * .8);
  }
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;

// A dome that follows the camera. Call .set(hour, time) every frame.
export function createSky({ clouds = 1 } = {}) {
  const light = lightAt(12);
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: THREE.BackSide, depthWrite: false, depthTest: true, toneMapped: false,
    uniforms: { zenith: { value: light.zenith }, mid: { value: light.mid }, horizon: { value: light.horizon }, sun: { value: light.sun }, dir: { value: light.dir }, time: { value: 0 }, stars: { value: 0 }, clouds: { value: clouds }, low: { value: 0 } } });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat);
  mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, light, set(hour, time) { lightAt(hour, light); mat.uniforms.time.value = time; mat.uniforms.stars.value = light.stars; } };
}

// The sky at one hour as an environment map, for reflections and soft light on materials.
export function skyEnv(renderer, hour) {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), sky = createSky();
  sky.set(hour, 0); s.add(sky.mesh);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: sky.light.mid.clone().multiplyScalar(0.35) }));
  ground.position.y = -2; s.add(ground);
  const rt = pm.fromScene(s, 0.02, 0.1, 100); pm.dispose(); sky.mesh.geometry.dispose(); sky.mesh.material.dispose();
  return rt.texture;
}

// Sun plus sky fill, already aimed and coloured. Call .set(light) after sky.set().
export function createSun({ size = 12, map = 2048, at = new THREE.Vector3() } = {}) {
  const sun = new THREE.DirectionalLight('#fff', 3), fill = new THREE.HemisphereLight('#fff', '#334', 0.6), group = new THREE.Group();
  sun.castShadow = true; sun.shadow.mapSize.set(map, map); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.1, far: size * 6 });
  group.add(sun, sun.target, fill); sun.target.position.copy(at);
  return { group, sun, fill, set(l) {
    sun.position.copy(at).addScaledVector(l.dir, size * 3); sun.color.copy(l.sun); sun.intensity = l.power;
    fill.color.copy(l.mid); fill.groundColor.copy(l.horizon).multiplyScalar(0.4); fill.intensity = l.ambient;
  } };
}
