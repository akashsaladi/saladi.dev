import { createSky, createSun, skyEnv } from '../sky.js';
import { shot, disposeAll } from '../kit.js';

// Stand-in until the real place is built.
export default async function create({ THREE, renderer, chapter }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.05, 2000);
  const sky = createSky(), sun = createSun(), move = shot([{ at: 0, pos: [0, 2, 9], look: [0, 1, 0] }, { at: 1, pos: [3, 2, 6], look: [0, 1, 0] }]);
  scene.environment = skyEnv(renderer, (chapter.from + chapter.to) / 2);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8a8f86', roughness: 1 }));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ color: '#c9653a', roughness: 0.35, clearcoat: 1 }));
  ball.position.y = 1; ball.castShadow = ground.receiveShadow = true;
  scene.add(sky.mesh, sun.group, ground, ball);
  return { scene, camera, anchors: { subject: ball.position },
    update({ t, hour, time }) { sky.set(hour, time); sun.set(sky.light); scene.fog = scene.fog || new THREE.Fog('#fff', 20, 60); scene.fog.color.copy(sky.light.horizon); move(camera, t); },
    dispose() { disposeAll(scene); } };
}
