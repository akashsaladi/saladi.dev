import * as THREE from 'three';
import { createSky } from '../sky.js';
import { disposeAll, shot, smooth } from '../kit.js';
import { createSea } from './clouds.js';

// Now and then a shooting star: one bright grain and the line it leaves. Each one is worked out from the clock.
function createMeteor() {
  const uniforms = { from: { value: new THREE.Vector3() }, to: { value: new THREE.Vector3() }, k: { value: 0 }, show: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform vec3 from, to; uniform float k; varying vec2 vP; void main(){ vP = position.xy; float head = k * 1.25, tail = max(0., head - .5);
  vec3 a = normalize(mix(from, to, mix(tail, head, position.x))), s = normalize(cross(a, to - from)); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * (a + s * position.y * .0016), 1.); gl_Position = p.xyww; }`,
    fragmentShader: `uniform float show; varying vec2 vP; void main(){ float w = exp(-vP.y * vP.y * 5.); gl_FragColor = vec4(mix(vec3(.5, .7, 1.), vec3(1., .97, .9), vP.x) * (pow(vP.x, 2.2) * 1.3 + 2.2 * smoothstep(.96, 1., vP.x)) * w * show, 1.); }` });
  const geo = new THREE.PlaneGeometry(1, 2, 24, 1).translate(0.5, 0, 0), mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = -7;
  const roll = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  return { mesh, set(time) {
    const every = 11, n = Math.floor(time / every), age = time - n * every - 2 - roll(n) * 6, k = age / (0.7 + roll(n + 9) * 0.5);
    mesh.visible = k > 0 && k < 1; if (!mesh.visible) return;
    // Kept to the sides and the top, clear of the words.
    const side = roll(n + 3) > 0.5 ? 1 : -1, x = side * (0.28 + roll(n + 5) * 0.22), y = 0.42 + roll(n + 7) * 0.16;
    uniforms.from.value.set(x, y, -1).normalize(); uniforms.to.value.set(x + side * (0.1 + roll(n + 1) * 0.12), y - 0.13 - roll(n + 2) * 0.08, -1).normalize();
    uniforms.k.value = k; uniforms.show.value = Math.sin(Math.PI * k) * 1.3;
  } };
}

export default async function create({ renderer, quality }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.05, 2000), sky = createSky({ clouds: 0.55 }), meteor = createMeteor();
  const sea = await createSea(renderer, { quality, level: 2, roll: 8, haze: 1 / 190, heaps: [
    [-40, -70, 16, 8], [44, -96, 18, 8], [-90, -210, 34, 13], [88, -230, 40, 12],
  ] });
  sea.attach(scene); scene.add(sky.mesh, meteor.mesh, sea.mesh);
  const move = shot([
    { at: 0, pos: [0, 12.5, 0], look: [0, 16.4, -20], fov: 42 }, { at: 0.72, pos: [0, 12, -26], look: [0, 15.8, -46], fov: 42 }, { at: 1, pos: [0, 10.2, -42], look: [0, 13, -62], fov: 40 },
  ]);
  const u = sea.uniforms, dawnTint = new THREE.Color('#ff8a58');
  return { scene, camera, bloom: { strength: 0.4, radius: 0.7, threshold: 0.85 }, exposure: 1,
    update({ t, hour, time, pointer, tall }) {
      const dawn = smooth(0.74, 1, t);
      sky.set(hour, time); const l = sky.light;
      sky.stars.uniforms.quiet.value = 0.55 * smooth(0.1, 0.25, t);
      move(camera, t); if (tall) { camera.fov += 14; camera.rotateY(-0.2); }
      camera.position.y += Math.sin(time * 0.2) * 0.1; camera.rotateY(-pointer.x * 0.02); camera.rotateX(pointer.y * 0.012);
      u.time.value = time; u.sunDir.value.copy(l.dir); u.sun.value.copy(l.sun).multiplyScalar(l.power * 0.3);
      u.skyTop.value.copy(l.mid).lerp(l.zenith, 0.4).multiplyScalar(0.7); u.skyLow.value.copy(l.horizon).multiplyScalar(0.18);
      u.glow.value.copy(dawnTint).multiplyScalar(dawn * 0.32);
      meteor.set(time);
    },
    dispose() { sea.dispose(); disposeAll(scene); } };
}
