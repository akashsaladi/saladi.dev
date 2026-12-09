import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Adapted from Rewamp-UI's WireframeRingOrb: a sphere drawn as breathing contour rings,
// draggable. Changes: plain JS, colours follow the theme, it pauses when off screen or in a
// background tab, and it holds still for people who ask for reduced motion.
export default function WireframeRingOrb({ className = '', speed = 1, ringCount = 11, colorVar = '--ink', accentVar = '--hot' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#ffffff';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 4.2);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    el.appendChild(renderer.domElement);

    const root = new THREE.Group();
    root.rotation.z = THREE.MathUtils.degToRad(32);
    root.rotation.x = THREE.MathUtils.degToRad(20);
    scene.add(root);

    const R = 1.15, SEG = 96, rings = [];
    for (let i = 0; i < ringCount; i++) {
      const t = ringCount > 1 ? (i / (ringCount - 1)) * 2 - 1 : 0;
      const z = t * 0.82 * R;
      const r = Math.sqrt(Math.max(0.08, R * R - z * z));
      const pts = [];
      for (let j = 0; j < SEG; j++) {
        const a = (j / SEG) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
      }
      // The equator takes the accent colour, the other rings the ink colour.
      const accent = i === Math.floor(ringCount / 2);
      const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(css(accent ? accentVar : colorVar)), transparent: true, opacity: 0.8 });
      const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
      root.add(line);
      rings.push({ line, z, phase: i * 0.55, accent });
    }

    const recolor = () => {
      rings.forEach((g) => g.line.material.color.set(css(g.accent ? accentVar : colorVar)));
      if (reduce || !raf) frame();
    };
    addEventListener('themechange', recolor);

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (reduce || !raf) frame();
    };

    const vel = { x: 0.004, y: 0.007 };
    let dragging = false, prev = { x: 0, y: 0 }, raf = 0, visible = true;
    const clock = new THREE.Clock();
    function frame() {
      const time = clock.getElapsedTime() * speed;
      rings.forEach((g) => {
        const s = 1 + Math.sin(time * 2.2 - g.phase) * 0.045;
        g.line.scale.set(s, s, 1);
        g.line.position.z = g.z + Math.cos(time * 1.8 - g.phase) * 0.035;
        g.line.material.opacity = 0.65 + Math.sin(time * 2 + g.phase) * 0.28;
      });
      if (!dragging && !reduce) {
        root.rotation.y += vel.y;
        root.rotation.x += vel.x;
        vel.y = THREE.MathUtils.lerp(vel.y, 0.007, 0.04);
        vel.x = THREE.MathUtils.lerp(vel.x, 0.004, 0.04);
      }
      renderer.render(scene, camera);
    }
    const loop = () => { frame(); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && visible && !reduce && !document.hidden) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    size();
    start();

    const down = (e) => { dragging = true; prev = { x: e.clientX, y: e.clientY }; };
    const move = (e) => {
      if (!dragging) return;
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      prev = { x: e.clientX, y: e.clientY };
      root.rotation.y += dx * 0.01;
      root.rotation.x += dy * 0.01;
      vel.x = dy * 0.003;
      vel.y = dx * 0.003;
      if (reduce) frame();
    };
    const up = () => { dragging = false; };
    el.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('themechange', recolor);
      el.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      rings.forEach((g) => { g.line.geometry.dispose(); g.line.material.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [speed, ringCount, colorVar, accentVar]);

  return <div ref={ref} className={`cursor-grab touch-pan-y active:cursor-grabbing ${className}`} aria-hidden="true" />;
}
