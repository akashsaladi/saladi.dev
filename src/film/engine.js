import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CHAPTERS } from './chapters.js';
import { clamp, damp, lerp, smooth } from './kit.js';

export const TILT = 0.13; // share of a chapter spent coming down from the sky, and going back up
const UP = new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.degToRad(62), 0, 0)); // where every cut happens
const UP_FOV = 45;

// Drives the film on one canvas. read() returns { index, t }: which chapter, and how far through it.
export function createFilm(canvas, { read, quality = 'high', onEvent = () => {}, onReady = () => {}, chapters = CHAPTERS } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: quality === 'high' ? 4 : 2 });
  const composer = new EffectComposer(renderer, target), blank = new THREE.Scene(), eye = new THREE.PerspectiveCamera(40, 1, 0.05, 2000);
  const pass = new RenderPass(blank, eye), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.35, 0.6, 0.9);
  composer.addPass(pass); composer.addPass(bloom); composer.addPass(new OutputPass());

  const live = new Map(), pointer = { x: 0, y: 0, tx: 0, ty: 0 }, clock = { time: 0, last: 0 };
  let w = 1, h = 1, raf = 0, shown = -1, smoothT = 0, dead = false, paused = false;

  const get = (i) => {
    if (i < 0 || i >= chapters.length) return null;
    if (!live.has(i)) {
      const slot = { ready: null }; live.set(i, slot);
      chapters[i].load().then((m) => m.default({ THREE, renderer, quality, chapter: chapters[i], emit: (name, data) => onEvent(chapters[i].id, name, data) }))
        .then(async (s) => {
          if (dead) { s.dispose?.(); return; }
          s.resize?.(w, h);
          await renderer.compileAsync(s.scene, s.camera); // no hitch the first time it is shown
          slot.ready = s; onReady(chapters[i].id);
        }).catch((e) => console.error('chapter', chapters[i].id, e));
    }
    return live.get(i).ready;
  };

  function resize() {
    w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, quality === 'high' ? 1.5 : 1.25);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h);
    live.forEach((s) => s.ready?.resize?.(w, h));
  }

  // The scene moves its own camera; this takes it to and from the sky, and slides the picture
  // clear of the words.
  function frameCamera(cam, c, t) {
    const down = c.open ? 0 : 1 - smooth(0, TILT, t), up = c.close ? 0 : smooth(1 - TILT, 1, t), k = Math.max(down, up);
    if (k > 0) { cam.quaternion.slerp(UP, k); cam.fov = lerp(cam.fov, UP_FOV, k); }
    const tall = w / h < 0.9, side = tall ? 'top' : c.side, hold = 1 - k;
    const dx = side === 'left' ? -0.17 : side === 'right' ? 0.17 : 0, dy = side === 'top' && c.side !== 'center' ? 0.2 : 0;
    cam.aspect = w / h;
    if (dx || dy) cam.setViewOffset(w, h, dx * w * hold, dy * h * hold, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }

  const v = new THREE.Vector3();
  function placeAnchors(s, id) {
    for (const name in s.anchors) {
      const el = document.querySelector(`[data-anchor="${id}.${name}"]`); if (!el) continue;
      v.copy(s.anchors[name]).project(s.camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      el.toggleAttribute('data-off', v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05);
    }
  }

  function draw(index, t, dt) {
    const s = get(index); if (!s) return false;
    const c = chapters[index];
    s.update({ t, hour: lerp(c.from, c.to, t), time: clock.time, dt, pointer, aspect: w / h, tall: w / h < 0.9 });
    frameCamera(s.camera, c, t);
    s.scene.updateMatrixWorld(); s.camera.updateMatrixWorld();
    pass.scene = s.scene; pass.camera = s.camera;
    bloom.enabled = quality === 'high'; Object.assign(bloom, { strength: 0.35, radius: 0.6, threshold: 0.9 }, s.bloom);
    renderer.toneMappingExposure = s.exposure ?? 1;
    composer.render(dt); placeAnchors(s, c.id); return true;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (paused) return;
    const dt = Math.min(0.05, (now - clock.last) / 1000 || 0.016); clock.last = now; clock.time += dt;
    pointer.x = damp(pointer.x, pointer.tx, 4, dt); pointer.y = damp(pointer.y, pointer.ty, 4, dt);
    const { index, t } = read();
    if (index !== shown) { smoothT = t; shown = index; } else smoothT = damp(smoothT, t, 7, dt);
    draw(index, clamp(smoothT), dt);
    get(index + 1);
    live.forEach((s, i) => { if (s.ready && Math.abs(i - index) > 1) { s.ready.dispose?.(); live.delete(i); } });
  }

  const move = (e) => { pointer.tx = (e.clientX / innerWidth) * 2 - 1; pointer.ty = -(e.clientY / innerHeight) * 2 + 1; };
  const vis = () => { paused = document.hidden; clock.last = performance.now(); };
  addEventListener('resize', resize); addEventListener('pointermove', move, { passive: true }); document.addEventListener('visibilitychange', vis);
  resize();
  return {
    start() { raf = requestAnimationFrame(tick); },
    pause(on) { paused = on; clock.last = performance.now(); },
    act(id, name, data) { return live.get(chapters.findIndex((c) => c.id === id))?.ready?.act?.(name, data); },
    // One frame at a fixed moment, for tests and stills. Resolves once it is drawn.
    async still(index, t, time = 6) { cancelAnimationFrame(raf); while (!get(index)) await new Promise((r) => setTimeout(r, 60)); clock.time = time; for (let i = 0; i < 3; i++) draw(index, t, 0.016); },
    renderer,
    stop() {
      dead = true; cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', vis);
      live.forEach((s) => s.ready?.dispose?.()); composer.dispose(); target.dispose(); renderer.dispose();
    },
  };
}
