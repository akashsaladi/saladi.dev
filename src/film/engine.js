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
export function createFilm(canvas, { read, quality = 'high', onEvent = () => {}, onReady = () => {}, onLive = () => {}, onLite = () => {}, chapters = CHAPTERS } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false;
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 });
  const composer = new EffectComposer(renderer, target), blank = new THREE.Scene(), eye = new THREE.PerspectiveCamera(40, 1, 0.05, 2000);
  const pass = new RenderPass(blank, eye), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.35, 0.6, 0.9);
  const out = new OutputPass(), look = { grain: { value: 0 }, vignette: { value: 0.1 } };
  // Film grain (which also hides banding in the sky) and a slight fall-off to the corners.
  Object.assign(out.material.uniforms, look);
  const end = out.material.fragmentShader.lastIndexOf('}');
  out.material.fragmentShader = `${out.material.fragmentShader.slice(0, end).replace('void main()', `uniform float grain, vignette;
float speck(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main()`)}
  vec2 away = vUv - .5; gl_FragColor.rgb *= 1. - vignette * smoothstep(.12, .62, dot(away, away) * 1.6);
  gl_FragColor.rgb += (speck(gl_FragCoord.xy + grain * 61.) - .5) * .022;
}`;
  const wide = bloom.setSize.bind(bloom); bloom.setSize = (x, y) => wide(x / 2, y / 2); // glow is soft, a quarter of the picture is plenty
  composer.addPass(pass); composer.addPass(bloom); composer.addPass(out);

  const live = new Map(), pointer = { x: 0, y: 0, tx: 0, ty: 0 }, clock = { time: 0, last: 0 };
  const small = new THREE.WebGLRenderTarget(64, 40, { type: THREE.HalfFloatType });
  const keep = quality === 'high' ? 9 : 1; // how many chapters away a place stays in memory
  let w = 1, h = 1, raf = 0, shown = -1, smoothT = 0, dead = false, paused = false, busy = false;
  let wasLive = false, rested = 0, lite = 0, lastT = 0, frame = 0, lastDrawn = -1, scale = 1, slow = 0, fast = 0, avg = 16; // resolution follows the machine

  const get = (i) => {
    if (i < 0 || i >= chapters.length) return null;
    if (!live.has(i)) {
      const slot = { ready: null }; live.set(i, slot); busy = true;
      chapters[i].load().then((m) => m.default({ THREE, renderer, quality, chapter: chapters[i], emit: (name, data) => onEvent(chapters[i].id, name, data) }))
        .then(async (s) => {
          if (dead) { s.dispose?.(); return; }
          s.resize?.(w, h);
          // Compile and upload now, for the kind of target it will really be drawn to, so there is
          // no hitch the first time it is shown.
          s.update({ t: 0.5, hour: lerp(chapters[i].from, chapters[i].to, 0.5), time: 0, dt: 0.016, pointer, aspect: w / h, tall: w / h < 0.9 });
          renderer.setRenderTarget(small); const wait = renderer.compileAsync(s.scene, s.camera); renderer.setRenderTarget(null);
          await wait; if (dead) { s.dispose?.(); return; }
          renderer.shadowMap.needsUpdate = true; lastDrawn = -1; renderer.setRenderTarget(small); renderer.render(s.scene, s.camera); renderer.setRenderTarget(null);
          slot.ready = s; onReady(chapters[i].id);
        }).catch((e) => console.error('chapter', chapters[i].id, e)).finally(() => { busy = false; });
    }
    return live.get(i).ready;
  };

  function sizeTo() {
    const dpr = Math.min(devicePixelRatio || 1, quality === 'high' ? 1.5 : 1.25) * scale;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h);
  }

  // Drop the resolution when frames run late, and bring it back slowly when there is room.
  function pace(ms) {
    if (ms > 100) return; // a tab switch or a loading stall, not a slow scene
    avg = lerp(avg, ms, 0.08);
    slow = avg > 21 ? slow + 1 : 0; fast = avg < 17.4 ? fast + 1 : 0;
    if (slow > 18 && scale > 0.6) { scale = Math.max(0.6, scale * 0.82); slow = 0; avg = 17; sizeTo(); }
    // Still late at the lowest size: give up the glow, the glass bar's lens and most shadow updates.
    else if (slow > 40 && !lite) { lite = 1; slow = 0; avg = 17; onLite(); }
    else if (fast > 420 && scale < 1) { scale = Math.min(1, scale * 1.1); fast = 0; sizeTo(); }
  }

  function resize() {
    w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight;
    sizeTo(); live.forEach((s) => s.ready?.resize?.(w, h));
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
    cam.updateProjectionMatrix(); return k;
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
    const k = frameCamera(s.camera, c, t), b = s.bloom || {};
    s.scene.updateMatrixWorld(); s.camera.updateMatrixWorld();
    pass.scene = s.scene; pass.camera = s.camera;
    bloom.enabled = quality === 'high' && !lite; // Every place agrees on these at the cut, so the sky never jumps.
    bloom.strength = lerp(b.strength ?? 0.35, 0.35, k); bloom.radius = lerp(b.radius ?? 0.6, 0.6, k); bloom.threshold = lerp(b.threshold ?? 0.9, 0.9, k);
    renderer.toneMappingExposure = lerp(s.exposure ?? 1, 1, k); look.grain.value = (clock.time * 24 | 0) % 97;
    renderer.shadowMap.needsUpdate = lastDrawn !== index || ++frame % (lite ? 8 : s.shadowEvery || 2) === 0; lastDrawn = index;
    composer.render(dt); placeAnchors(s, c.id); return true;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (paused) return;
    const ms = now - clock.last, dt = Math.min(0.05, ms / 1000 || 0.016); clock.last = now; clock.time += dt;
    pointer.x = damp(pointer.x, pointer.tx, 4, dt); pointer.y = damp(pointer.y, pointer.ty, 4, dt);
    const { index, t } = read(); rested = Math.abs(t - lastT) < 0.0004 ? rested + ms : 0; lastT = t;
    if (index !== shown) { smoothT = t; shown = index; } else smoothT = damp(smoothT, t, 7, dt);
    const ok = draw(index, clamp(smoothT), dt); if (ok !== wasLive) { wasLive = ok; onLive(ok); }
    if (ok) {
      if (!busy) pace(ms);
      // Building a place takes a moment, so wait for a pause in the scrolling unless the next one is near.
      if (!busy && (rested > 700 || t > 0.45)) for (const i of rested > 700 ? [index + 1, index - 1, index + 2, index + 3, index - 2] : [index + 1]) if (chapters[i] && !live.has(i) && Math.abs(i - index) <= keep) { get(i); break; }
    }
    live.forEach((s, i) => { if (s.ready && Math.abs(i - index) > keep) { s.ready.dispose?.(); live.delete(i); } });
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
    renderer, get scale() { return scale; }, get ms() { return avg; },
    stop() {
      dead = true; cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', vis);
      live.forEach((s) => s.ready?.dispose?.()); composer.dispose(); target.dispose(); small.dispose(); renderer.dispose();
    },
  };
}
