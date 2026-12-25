import * as THREE from 'three';
import { createSky } from '../sky.js';
import { disposeAll, lerp, seeded, shot, smooth } from '../kit.js';

// A sea of cumulus, ray marched into its own small picture and laid over the sky.
// One unit is about a hundred metres. The night chapter uses the same sea.
const screen = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

// Tiling 3D noise, drawn slice by slice on the graphics card. r: billows with softer shapes mixed in, g: billows, b: fine billows, a: slow swell.
const noiseFrag = `varying vec2 vUv; uniform float z;
vec3 h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float cell(vec3 p, float n){ p *= n; vec3 i = floor(p), f = fract(p); float d = 1.;
  for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int k = -1; k < 2; k++) { vec3 g = vec3(x, y, k), o = h3(mod(i + g, n) + n * 7.) + g - f; d = min(d, dot(o, o)); }
  return 1. - sqrt(d); }
float grad(vec3 p, float n){ p *= n; vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.); float r[8];
  for (int k = 0; k < 8; k++) { vec3 g = vec3(k & 1, (k >> 1) & 1, (k >> 2) & 1); r[k] = dot(h3(mod(i + g, n) + 19. + n) * 2. - 1., f - g); }
  return mix(mix(mix(r[0], r[1], u.x), mix(r[2], r[3], u.x), u.y), mix(mix(r[4], r[5], u.x), mix(r[6], r[7], u.x), u.y), u.z); }
void main(){ vec3 p = vec3(vUv, z);
  float swell = grad(p, 3.) + .5 * grad(p + .3, 6.) + .25 * grad(p + .6, 12.), a = cell(p, 4.), b = cell(p, 8.), c = cell(p, 16.);
  float puff = a * .6 + b * .28 + c * .12, fine = b * .3 + c * .42 + cell(p + .37, 22.) * .28;
  gl_FragColor = vec4(clamp(puff * .72 + (swell * .5 + .5) * .3, 0., 1.), puff, fine, clamp(swell * .7 + .5, 0., 1.)); }`;

const marchFrag = `varying vec2 vUv; uniform highp sampler3D vol; uniform mat4 toWorld, toView; uniform vec3 eye, sun, sunDir, skyTop, skyLow, glow, glowDir; uniform vec4 heaps[HEAPS]; uniform float time, level, roll, haze, frame;
const float TOP = 27.;
float tops(vec2 x){
  float h = level + (textureLod(vol, vec3(x * .0043, .21), 0.).a - .5) * roll + (textureLod(vol, vec3(x.yx * .0117 + .3, .7), 0.).a - .5) * roll * .55;
  for (int i = 0; i < HEAPS; i++) { vec2 d = (x - heaps[i].xy) / heaps[i].z; h += heaps[i].w * exp(-dot(d, d)); }
  return h; }
// Above zero inside a cloud. The first noise makes the domes, the next two the cauliflower on them.
float shape(vec3 p, float h, float lod){ return h - p.y + (textureLod(vol, p * vec3(.0171, .0205, .0171) + vec3(0., -time * .0012, time * .0008), lod).r - .56) * 13.; }
float dens(vec3 p, float h, float t){
  float f = shape(p, h, 0.); if (f < -1.6 || f > 3.) return f;
  f += (textureLod(vol, p.zyx * .071 + vec3(time * .002, -time * .004, 0.), max(0., log2(t * .012))).g - .5) * 3.1;
  if (t < 60.) f += (textureLod(vol, p.yxz * .27 - vec3(time * .006, 0., 0.), max(0., log2(t * .07))).b - .45) * .95 * smoothstep(60., 20., t);
  return f; }
float hg(float m, float g){ float g2 = g * g; return (1. - g2) / pow(1. + g2 - 2. * g * m, 1.5); }
void main(){
  vec4 far = toView * vec4(vUv * 2. - 1., 1., 1.); vec3 rd = normalize(mat3(toWorld) * (far.xyz / far.w)), ro = eye;
  float t = ro.y > TOP ? (ro.y - TOP) / max(-rd.y, 1e-4) : 0., end = rd.y > 0. ? (TOP - ro.y) / rd.y : min((ro.y + 7.) / max(-rd.y, 1e-4), 520.);
  end = min(end, 520.);
  if (rd.y > .75 || t >= end) { gl_FragColor = vec4(0.); return; }
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy + frame * 5.588238, vec2(.06711056, .00583715))));
  float mu = dot(rd, sunDir), T = 1., cover = 0.; vec3 col = vec3(0.);
  // Light scattered once, then twice and more, each time softer and going deeper.
  vec3 ph = vec3(min(mix(hg(mu, -.2), hg(mu, .78), .55), 7.), mix(hg(mu, -.1), hg(mu, .45), .55), 1.) * vec3(1., .5, .24);
  float back = pow(max(dot(rd, glowDir), 0.), 5.);
  t += grain * .3;
  for (int i = 0; i < STEPS; i++) {
    if (t > end || T < .015) break;
    vec3 p = ro + rd * t; float h = tops(p.xz), f = dens(p, h, t);
    if (f <= 0.) { t += max(-f * .62, .1 + t * .017) * (.88 + .24 * grain); continue; }
    float d = min(f * .75, 1.) * 2.1 * smoothstep(.15, 2.6, t + .6), ds = (.24 + t * .0135) * (.75 + .5 * grain), a = exp(-d * ds);
    float tau = d * .22, l = .45;
    for (int j = 0; j < LIGHT; j++) { vec3 q = p + sunDir * l; tau += clamp(shape(q, h, 0.) * .5 + .05, 0., 1.) * l * .85; l *= 2.1; }
    float open = clamp((p.y - h + 6.5) / 8., 0., 1.); open = .22 + .78 * open * open;
    float thin = 1. - .55 * exp(-d * 2.6) * (1. - max(mu, 0.));
    vec3 s = sun * dot(ph, exp(-tau * vec3(1., .34, .1))) * thin + (skyTop * open + skyLow * (.35 + .65 * exp(-f * 1.4))) + glow * back * (.25 + exp(-f * 1.8));
    float fade = exp(-pow(t * haze, 1.7)), w = T * (1. - a) * fade;
    col += s * w; cover += w; T *= a; t += ds;
  }
  if (rd.y < 0. && T > .015) { float w = T * exp(-pow(min(t, end) * haze, 1.7)) * smoothstep(0., -.11, rd.y); col += (skyTop * .3 + skyLow * .4) * w; cover += w; }
  gl_FragColor = vec4(col, cover);
}`;

// Four soft taps, which also average the marching grain away.
const layFrag = `varying vec2 vUv; uniform sampler2D map; uniform vec2 px; uniform float show;
void main(){ vec2 o = px * 1.1; vec4 c = texture2D(map, vUv + o) + texture2D(map, vUv - o) + texture2D(map, vUv + vec2(o.x, -o.y)) + texture2D(map, vUv + vec2(-o.x, o.y));
  gl_FragColor = c * .25 * show; }`;

function drawNoise(renderer, size) {
  const rt = new THREE.WebGL3DRenderTarget(size, size, size, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true });
  rt.texture.wrapS = rt.texture.wrapT = rt.texture.wrapR = THREE.RepeatWrapping; rt.texture.mipmapsAutoUpdate = false;
  const mat = new THREE.ShaderMaterial({ vertexShader: screen, fragmentShader: noiseFrag, uniforms: { z: { value: 0 } }, depthTest: false, depthWrite: false });
  const scene = new THREE.Scene(), cam = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), was = renderer.getRenderTarget();
  quad.frustumCulled = false; scene.add(quad);
  for (let i = 0; i < size; i++) { mat.uniforms.z.value = (i + 0.5) / size; if (i === size - 1) rt.texture.mipmapsAutoUpdate = true; renderer.setRenderTarget(rt, i); renderer.render(scene, cam); }
  renderer.setRenderTarget(was); quad.geometry.dispose(); mat.dispose(); return rt;
}

// heaps: [x, z, radius, height] of the towers. Put .mesh in the scene and call .attach(scene).
export async function createSea(renderer, { quality = 'high', heaps, level = 3, roll = 9, haze = 1 / 165 }) {
  const high = quality === 'high', vol = drawNoise(renderer, high ? 80 : 48), rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false });
  const u = { vol: { value: vol.texture }, toWorld: { value: new THREE.Matrix4() }, toView: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, sun: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() },
    skyTop: { value: new THREE.Color() }, skyLow: { value: new THREE.Color() }, glow: { value: new THREE.Color(0) }, glowDir: { value: new THREE.Vector3(0.24, 0.02, -1).normalize() },
    heaps: { value: heaps.map((h) => new THREE.Vector4(...h)) }, time: { value: 0 }, level: { value: level }, roll: { value: roll }, haze: { value: haze }, frame: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ vertexShader: screen, fragmentShader: marchFrag, uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending, defines: { HEAPS: heaps.length, STEPS: high ? 60 : 40, LIGHT: high ? 4 : 3 } });
  const inner = new THREE.Scene(), cam = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; inner.add(quad);
  const lay = new THREE.ShaderMaterial({ vertexShader: screen, fragmentShader: layFrag, uniforms: { map: { value: rt.texture }, px: { value: new THREE.Vector2() }, show: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lay); mesh.frustumCulled = false; mesh.renderOrder = -5;
  const cap = high ? 120000 : 60000, size = new THREE.Vector2();
  await renderer.compileAsync(inner, cam);

  // Marched here and not in update, because the camera only gets its final tilt after update.
  const render = (r, scene, camera, target) => {
    if (target) size.set(target.width, target.height); else r.getDrawingBufferSize(size);
    const k = Math.min(0.42, Math.sqrt(cap / (size.x * size.y))), w = Math.max(8, Math.round(size.x * k)), h = Math.max(8, Math.round(size.y * k));
    if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); lay.uniforms.px.value.set(1 / w, 1 / h); }
    u.toWorld.value.copy(camera.matrixWorld); u.toView.value.copy(camera.projectionMatrixInverse); u.eye.value.setFromMatrixPosition(camera.matrixWorld);
    r.setRenderTarget(rt); r.render(inner, cam); r.setRenderTarget(target);
  };
  return { mesh, uniforms: u, attach(scene) { scene.onBeforeRender = render; },
    dispose() { vol.dispose(); rt.dispose(); mat.dispose(); lay.dispose(); quad.geometry.dispose(); mesh.geometry.dispose(); } };
}

// A few birds a long way off, wings drawn as four thin triangles that flap in the vertex shader.
function createBirds(count) {
  const wing = [0, 0, 0.16, 0, 0, -0.2, 0.55, 0, 0.02, 0.55, 0, 0.02, 0, 0, -0.2, 0.5, 0, -0.14, 0.55, 0, 0.02, 0.5, 0, -0.14, 1.15, 0, -0.16];
  const body = [0, 0, 0.42, -0.07, 0, 0, 0.07, 0, 0, -0.07, 0, 0, 0, 0, -0.45, 0.07, 0, 0], left = wing.map((v, i) => (i % 3 ? v : -v));
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...wing, ...left, ...body], 3));
  const rnd = seeded(8), at = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { const side = i % 2 ? 1 : -1, row = Math.ceil(i / 2); at.set([side * row * (0.34 + rnd() * 0.16) + rnd() * 0.2, (rnd() - 0.5) * 0.4 + row * 0.03, row * (0.26 + rnd() * 0.2), rnd() * 6.3], i * 4); }
  geo.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4)); geo.instanceCount = count;
  const uniforms = { time: { value: 0 }, show: { value: 1 }, tint: { value: new THREE.Color() } };
  const mat = new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `attribute vec4 at; uniform float time; void main(){ vec3 p = position; float span = abs(p.x), beat = sin(time * (6.4 + at.w * .16) + at.w * 3. - span * .9), rest = smoothstep(-.3, .5, sin(time * .55 + at.w));
  p.y += span * (beat * .52 * rest + .16) - .04 * beat * rest; p.x *= 1. - .1 * abs(beat); p = p * .105 + at.xyz * .9 + vec3(sin(time * .3 + at.w), cos(time * .37 + at.w * 2.), 0.) * .05; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform vec3 tint; uniform float show; void main(){ gl_FragColor = vec4(tint, show); }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = -4;
  return { mesh, uniforms };
}

export default async function create({ renderer, quality }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.05, 2000), sky = createSky();
  const sea = await createSea(renderer, { quality, heaps: [
    [0, -56, 9, 5.5], // the one we fly through
    [31, -92, 17, 11], [-46, -84, 19, 15], // right, under the sun, and left
    [-120, -230, 36, 17], [96, -260, 44, 16], [-20, -330, 60, 7],
  ] });
  sea.attach(scene);
  const birds = createBirds(quality === 'high' ? 13 : 9);
  scene.add(sky.mesh, sea.mesh, birds.mesh);
  const move = shot([
    { at: 0, pos: [0, 9.4, 0], look: [0, 10.9, -20], fov: 40 }, { at: 0.35, pos: [0.6, 9.3, -22], look: [1.4, 10.4, -42], fov: 41 },
    { at: 0.62, pos: [1, 8.2, -50], look: [2.4, 8.6, -70], fov: 44 }, { at: 0.8, pos: [1.5, 11.5, -64], look: [3, 13.5, -84], fov: 44 }, { at: 1, pos: [2, 17, -78], look: [3, 24, -98], fov: 45 },
  ]);
  const u = sea.uniforms, bloom = { strength: 0.3, radius: 0.75, threshold: 1.1 };
  return { scene, camera, bloom, exposure: 0.86,
    update({ t, hour, time, pointer, tall }) {
      sky.set(hour, time); const l = sky.light;
      move(camera, t); if (tall) camera.fov += 12;
      camera.position.y += Math.sin(time * 0.23) * 0.12; camera.rotation.z += Math.sin(time * 0.17) * 0.006 - pointer.x * 0.008;
      camera.rotateY(-pointer.x * 0.02); camera.rotateX(pointer.y * 0.012);
      u.time.value = time; u.sunDir.value.copy(l.dir); u.sun.value.copy(l.sun).multiplyScalar(l.power * 0.27);
      u.skyTop.value.copy(l.mid).lerp(l.zenith, 0.45).multiplyScalar(0.62 + 0.3 * l.ambient); u.skyLow.value.copy(l.horizon).lerp(l.mid, 0.5).multiplyScalar(0.2);
      const pass = (time * 0.011 + 0.32) % 1; // they cross the sky in a minute and a half, then come round again
      birds.uniforms.time.value = time; birds.uniforms.show.value = 0.82 * (1 - smooth(0.3, 0.42, t)) * smooth(0, 0.08, pass) * (1 - smooth(0.92, 1, pass)); birds.mesh.visible = birds.uniforms.show.value > 0.01;
      birds.uniforms.tint.value.copy(l.mid).multiplyScalar(0.16);
      birds.mesh.position.set(camera.position.x + lerp(-13, 8, pass), 13.2 + pass * 1.2, camera.position.z - 27); birds.mesh.rotation.set(0.12, 2.2, 0.1);
    },
    dispose() { sea.dispose(); disposeAll(scene); } };
}
