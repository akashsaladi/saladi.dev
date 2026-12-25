import * as THREE from 'three';
import text from '../data/stars.js';

// The night sky itself: real stars as points, and the moon. Both hang on the sky dome, so every
// chapter that uses the dome shows the same ones.
const RAD = Math.PI / 180, LAT = 16.46 * RAD, FACING = 128 * RAD; // compass direction of -Z

// Turns star positions (equatorial) into the world for a given hour. 15 degrees an hour, about the pole.
export function skyTurn(hour, out) {
  const th = (hour * 15 - 105) * RAD, sP = Math.sin(LAT), cP = Math.cos(LAT), sF = Math.sin(FACING), cF = Math.cos(FACING);
  const col = (i, up, north, east) => { out.elements[i * 4] = east * cF - north * sF; out.elements[i * 4 + 1] = up; out.elements[i * 4 + 2] = -(north * cF + east * sF); };
  col(0, cP * Math.cos(th), -sP * Math.cos(th), -Math.sin(th));
  col(1, cP * Math.sin(th), -sP * Math.sin(th), Math.cos(th));
  col(2, sP, cP, 0);
  return out;
}

// Direction in equatorial space from right ascension and declination in degrees.
export const toward = (ra, dec) => new THREE.Vector3(Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD));

const TINTS = ['#9dbcff', '#b4cbff', '#cfdcff', '#eef1ff', '#fff6ea', '#ffe9cb', '#ffd9a8', '#ffc58a', '#ffb070', '#ff9d5c'].map((c) => new THREE.Color(c));

let data = null;
function decode() {
  if (data) return data;
  const n = Math.floor(text.length / 9), pos = new Float32Array(n * 3), info = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const s = text.slice(i * 9, i * 9 + 9), v = toward(parseInt(s.slice(0, 3), 36) / 10, parseInt(s.slice(3, 6), 36) / 10 - 90), c = TINTS[+s[8]] || TINTS[4];
    v.toArray(pos, i * 3); info.set([c.r, c.g, c.b, parseInt(s.slice(6, 8), 36) / 10 - 2], i * 4);
  }
  return (data = { pos, info });
}

export function createStars() {
  const d = decode(), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); geo.setAttribute('info', new THREE.BufferAttribute(d.info, 4));
  const uniforms = { amount: { value: 0 }, time: { value: 0 }, tall: { value: 900 }, quiet: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute vec4 info; uniform float amount, time, tall, quiet; varying vec3 vCol;
void main(){
  vec3 w = mat3(modelMatrix) * position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * w, 1.); gl_Position = p.xyww;
  float mag = info.a, flux = pow(2.512, -mag * .62);
  // The bright ones come out first at dusk, and all of them fade in the thick air near the ground.
  float seen = smoothstep(0., .35, amount * 1.55 - (mag + 1.5) * .16) * smoothstep(.015, .3, w.y);
  float twinkle = 1. + .22 * sin(time * (2. + fract(mag * 7.7) * 3.) + position.x * 900.) * (1.1 - w.y);
  vec2 at = p.xy / max(p.w, .001); float hush = 1. - quiet * exp(-dot(at * vec2(.9, 1.1), at * vec2(.9, 1.1)) * 1.6);
  float size = clamp(1.55 + 1.5 * flux, 1.7, 5.4) * tall / 900.;
  gl_PointSize = max(size, 1.8) * 1.6;
  vCol = mix(vec3(dot(info.rgb, vec3(.33))), info.rgb, 1.5) * (.16 + 1.5 * flux) * seen * twinkle * hush;
  if (seen < .004) gl_Position = vec4(2., 2., 2., 1.);
}`,
    fragmentShader: `varying vec3 vCol; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); gl_FragColor = vec4(vCol * exp(-r * 3.6) * (1. - smoothstep(.7, 1., r)), 1.); }` });
  const mesh = new THREE.Points(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = -9; mesh.matrixAutoUpdate = false;
  mesh.onBeforeRender = (r) => { const t = r.getRenderTarget(); uniforms.tall.value = t ? t.height : r.domElement.height; };
  return { mesh, uniforms };
}

// A waning moon, lit from the side the sun will come up on, with the dark side just visible.
export function createMoon(noise) {
  const uniforms = { dir: { value: new THREE.Vector3(0, 1, 0) }, amount: { value: 0 }, warm: { value: 0 }, noise: { value: noise } }, HALO = 9;
  const mat = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, toneMapped: false, premultipliedAlpha: true,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `uniform vec3 dir; varying vec2 vP;
void main(){ vec3 r = normalize(cross(vec3(0., 1., .001), -dir)), u = cross(dir, -r); vP = position.xy * ${HALO}.;
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * (dir + (r * position.x + u * position.y) * ${(0.0165 * HALO).toFixed(4)}), 1.); gl_Position = p.xyww; }`,
    fragmentShader: `uniform sampler2D noise; uniform float amount, warm; varying vec2 vP;
void main(){
  float r2 = dot(vP, vP), r = sqrt(r2), edge = fwidth(r) * 1.2, disc = 1. - smoothstep(1. - edge, 1. + edge * .2, r);
  vec3 n = vec3(vP, sqrt(max(0., 1. - r2))), sun = normalize(vec3(.62, -.62, .2));
  vec2 q = n.xy / (1. + n.z * .75);
  // Large dark seas, then rough ground and a few bright rayed craters.
  float seas = smoothstep(.44, .62, texture2D(noise, q * .16 + vec2(.31, .63)).g), rough = texture2D(noise, q * .7 + .2).g;
  float bump = texture2D(noise, (q + sun.xy * .012) * .7 + .2).g - rough;
  float ray = exp(-dot(q - vec2(.18, -.52), q - vec2(.18, -.52)) * 70.) + .6 * exp(-dot(q - vec2(-.3, .12), q - vec2(-.3, .12)) * 160.);
  float ground = mix(.95, .5, seas) * (.72 + .5 * rough) + ray * .35;
  float light = smoothstep(-.03, .32, dot(n, sun) + bump * 1.1);
  vec3 tone = mix(vec3(1., .965, .9), vec3(1., .86, .68), warm);
  vec3 face = tone * ground * (light * 1.7) + vec3(.035, .05, .08) * ground * .8;
  float out1 = max(r - 1., 0.), veil = .11 * exp(-out1 * 1.5) + .03 * exp(-out1 * .55);
  veil *= smoothstep(${HALO}., ${HALO}. * .55, r) * (1. + .4 * dot(vP / max(r, .3), sun.xy));
  gl_FragColor = vec4((face * disc + mix(vec3(.6, .75, 1.), tone, .5 + warm * .4) * veil * (1. - disc * .8)) * amount, disc * amount);
}` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false; mesh.renderOrder = -8;
  return { mesh, uniforms };
}
