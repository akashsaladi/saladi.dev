import * as THREE from 'three';
import { clamp, lerp, seeded, smooth } from './kit.js';
import { createMoon, createStars, skyTurn, toward } from './stars.js';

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
  [20.4, '#050913', '#0b1735', '#1a2c50', '#9db4ea', 0.46, 0.24, [0.47, 0.5, -0.88], 0.97],
  [22.6, '#03060e', '#081128', '#13213f', '#9db4ea', 0.44, 0.21, [0.45, 0.4, -0.92], 1],
  [24, '#060c1f', '#1a2a50', '#5a5670', '#b9c4e6', 0.5, 0.3, [0.42, 0.33, -0.94], 0.85],
].map((k) => ({ h: k[0], zenith: new THREE.Color(k[1]), mid: new THREE.Color(k[2]), horizon: new THREE.Color(k[3]), sun: new THREE.Color(k[4]), power: k[5], ambient: k[6], dir: new THREE.Vector3(...k[7]).normalize(), stars: k[8] }));
const BLEND = ['zenith', 'mid', 'horizon', 'sun'];

export function lightAt(hour, out = { zenith: new THREE.Color(), mid: new THREE.Color(), horizon: new THREE.Color(), sun: new THREE.Color(), dir: new THREE.Vector3() }) {
  const h = clamp(hour, KEYS[0].h, KEYS.at(-1).h);
  let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1].h) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = (h - a.h) / (b.h - a.h);
  for (const c of BLEND) out[c].lerpColors(a[c], b[c], t);
  out.dir.lerpVectors(a.dir, b.dir, t).normalize();
  out.power = lerp(a.power, b.power, t); out.ambient = lerp(a.ambient, b.ambient, t); out.stars = lerp(a.stars, b.stars, t);
  return out;
}

// Where the sun itself is. After sunset the light above comes from the moon, but the glow it
// leaves on the horizon stays where it went down, and returns where it will rise.
const SET = new THREE.Vector3(-0.6, 0.015, -0.9).normalize(), RISE = new THREE.Vector3(0.24, -0.05, -1).normalize();
const DUSK = new THREE.Color('#e8703f'), DAWN = new THREE.Color('#ff9a62');

// One tiling noise picture shared by the clouds, the Milky Way and the moon, so the sky never has
// to work noise out per pixel. r: combed wisps, g: soft lumps, b: fine lumps.
let noiseTex = null;
export function skyNoise() {
  if (noiseTex) return noiseTex;
  const N = 256, rnd = seeded(41), grid = new Float32Array(4096).map(() => rnd()), px = new Uint8Array(N * N * 4), soft = new Float32Array(N * N);
  const value = (x, y, f, s) => {
    const X = x * f, Y = y * f, xi = Math.floor(X), yi = Math.floor(Y), u = X - xi, v = Y - yi, m = (n) => ((n % f) + f) % f;
    const at = (a, b) => grid[(m(a) * 57 + m(b) * 131 + s * 977) & 4095], su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
    return lerp(lerp(at(xi, yi), at(xi + 1, yi), su), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), su), sv);
  };
  const fbm = (x, y, f, oct, s) => { let a = 0.5, r = 0, w = 0; for (let i = 0; i < oct; i++) { r += a * value(x, y, f, s + i); w += a; a *= 0.52; f *= 2; } return r / w; };
  for (let i = 0; i < N * N; i++) soft[i] = fbm((i % N) / N, Math.floor(i / N) / N, 4, 5, 0);
  for (let i = 0; i < N * N; i++) {
    const x = (i % N) / N, y = Math.floor(i / N) / N, w = soft[i] - 0.5, w2 = soft[(i + 128 * N + 77) % (N * N)] - 0.5;
    px[i * 4] = 255 * clamp((fbm(x + w * 0.34, y + w2 * 0.16, 5, 5, 9) - 0.5) * 1.5 + 0.5);
    px[i * 4 + 1] = 255 * clamp((soft[i] - 0.5) * 1.5 + 0.5); px[i * 4 + 2] = 255 * fbm(x, y, 24, 3, 21); px[i * 4 + 3] = 255;
  }
  noiseTex = new THREE.DataTexture(px, N, N);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping; noiseTex.magFilter = THREE.LinearFilter; noiseTex.minFilter = THREE.LinearMipmapLinearFilter;
  noiseTex.generateMipmaps = true; noiseTex.anisotropy = 2; noiseTex.needsUpdate = true;
  return noiseTex;
}

const vec = (v) => `vec3(${v.x.toFixed(5)}, ${v.y.toFixed(5)}, ${v.z.toFixed(5)})`;
const POLE = toward(192.86, 27.13), CORE = toward(266.4, -28.94), ALONG = new THREE.Vector3().crossVectors(POLE, CORE);

const vert = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`;
const frag = `
varying vec3 vDir; uniform vec3 zenith, mid, horizon, sun, sunDir, glow, moonDir, moon; uniform float time, stars, clouds, disc, side; uniform mat4 turn; uniform sampler2D noise;
void main(){
  vec3 d = normalize(vDir); float y = max(d.y, 0.);
  // Thick air near the ground, thin above. The side facing a low sun is warmer than the far side.
  float toSun = dot(normalize(d.xz + 1e-5), normalize(sunDir.xz + 1e-5)) * .5 + .5;
  vec3 low = mix(horizon, mix(mid, horizon, .62) * .96, side * (1. - toSun));
  float thin = 1. - y;
  vec3 c = mix(mix(zenith, mid, thin * thin * sqrt(thin)), low, exp(-y * (6.6 - 1.6 * side * toSun)));
  c += glow * exp(-y * 9.) * toSun * toSun * toSun;
  float s = max(dot(d, sunDir), 0.), s2 = s * s, s8 = s2 * s2 * s2 * s2;
  c += sun * disc * (smoothstep(.99985, .99993, s) * 9. + exp((s - 1.) * 900.) * 1.5 + exp((s - 1.) * 70.) * .3 + s8 * .15);

  if (stars > 0.) {
    vec3 e = (vec4(d, 0.) * turn).xyz; float b = dot(e, ${vec(POLE)}), core = dot(e, ${vec(CORE)}), l = atan(dot(e, ${vec(ALONG)}), core) * .3183;
    float bulge = smoothstep(.1, 1., core), wide = .11 + .13 * bulge, band = exp(-b * b / (wide * wide));
    if (band > .01) {
      vec4 n = textureLod(noise, vec2(l * 2., b * .9), 1.), f = textureLod(noise, vec2(l * 5., b * 2.4 + .3), 0.);
      float rift = smoothstep(.5, .74, n.g * .62 + f.r * .42) * exp(-pow((b - .015) / (.05 + .05 * bulge), 2.)) * (.45 + .55 * bulge);
      vec3 milk = mix(vec3(.5, .62, 1.), vec3(1., .8, .62), bulge * .8 * exp(-b * b * 40.));
      c += milk * band * (.3 + bulge) * (.45 + .9 * n.r * f.g) * (1. - rift * .85) * .034 * stars * stars * smoothstep(.03, .5, d.y);
    }
  }

  if (clouds > 0.) {
    // High thin cloud on a flat layer: density here, and a step nearer the sun for the lit edge.
    vec2 p = d.xz / (y + .16) * .13 + vec2(time * .0007, 0.); float up = smoothstep(.02, .24, d.y);
    vec4 far = texture2D(noise, p * .43 + .17);
    vec2 q = p * vec2(.8, 1.25) + far.gb * .11, toward = (sunDir.xz / (abs(sunDir.y) + .3) - p * 2.) * .009;
    float n = texture2D(noise, q).r, ahead = texture2D(noise, q + toward).r, some = smoothstep(.34, .72, far.g);
    float m = smoothstep(.44, .86, n * .82 + some * .24) * up * some * clouds, edge = clamp(.5 + (n - ahead) * 2.4, 0., 1.);
    vec3 lamp = disc > 0. ? sun * disc : vec3(0.), shade = mix(mid, low, .4) * .9 + zenith * .08;
    vec3 lit = shade + lamp * (.12 + .42 * edge) * (.55 + 1.3 * s8) + glow * toSun * .5 + moon * exp((dot(d, moonDir) - 1.) * 14.) * (.3 + edge) * .22;
    c = mix(c, lit, m * mix(.78, .5, stars));
  }
  // A hair of noise so the gradient never shows steps.
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * (.004 * c + .0006);
  gl_FragColor = vec4(max(c, 0.), 1.);
  #include <colorspace_fragment>
}`;

// A dome that follows the camera, with the stars and the moon on it. Call .set(hour, time) every frame.
export function createSky({ clouds = 1 } = {}) {
  const light = lightAt(12), noise = skyNoise(), moon = createMoon(noise), stars = createStars();
  const u = { zenith: { value: light.zenith }, mid: { value: light.mid }, horizon: { value: light.horizon }, sun: { value: light.sun }, sunDir: { value: new THREE.Vector3() }, glow: { value: new THREE.Color() },
    moonDir: moon.uniforms.dir, moon: { value: new THREE.Color() }, time: { value: 0 }, stars: { value: 0 }, clouds: { value: clouds }, disc: { value: 1 }, side: { value: 0 }, turn: { value: stars.mesh.matrix }, noise: { value: noise } };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: THREE.BackSide, depthWrite: false, depthTest: true, toneMapped: false, uniforms: u });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat);
  // Drawn after the solid things, so the sky only costs the pixels it shows in.
  mesh.frustumCulled = false; mesh.renderOrder = 10; mesh.add(stars.mesh, moon.mesh);
  return { mesh, light, stars, moon, uniforms: u, set(hour, time) {
    lightAt(hour, light); u.time.value = time; u.stars.value = light.stars > 0.03 ? light.stars : 0;
    const down = smooth(18.3, 20.6, hour), dawn = smooth(22.4, 24, hour);
    u.disc.value = 1 - smooth(18.4, 18.65, hour);
    if (hour <= 18.4) u.sunDir.value.copy(light.dir); else if (hour < 21.5) u.sunDir.value.copy(SET); else u.sunDir.value.copy(RISE);
    u.side.value = hour < 18.4 ? 1 - smooth(0.1, 0.7, light.dir.y) : Math.max(1 - down, dawn);
    if (hour < 21.5) u.glow.value.copy(DUSK).multiplyScalar(smooth(17.6, 18.5, hour) * (1 - down) * 0.42); else u.glow.value.copy(DAWN).multiplyScalar(dawn * 0.6);
    const lit = smooth(18.9, 19.4, hour);
    moon.uniforms.dir.value.copy(light.dir); moon.uniforms.amount.value = lit; moon.uniforms.warm.value = dawn; moon.mesh.visible = lit > 0;
    u.moon.value.copy(light.sun).multiplyScalar(lit);
    stars.mesh.visible = light.stars > 0.03; stars.uniforms.amount.value = light.stars; stars.uniforms.time.value = time;
    if (stars.mesh.visible) { skyTurn(hour, stars.mesh.matrix); stars.mesh.matrixWorldNeedsUpdate = true; }
  } };
}

// The sky at one hour as an environment map, for reflections and soft light on materials.
export function skyEnv(renderer, hour) {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), sky = createSky();
  sky.set(hour, 0); sky.stars.mesh.visible = sky.moon.mesh.visible = false; s.add(sky.mesh);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: sky.light.mid.clone().multiplyScalar(0.35) }));
  ground.position.y = -2; s.add(ground);
  const rt = pm.fromScene(s, 0.02, 0.1, 100); pm.dispose();
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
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
