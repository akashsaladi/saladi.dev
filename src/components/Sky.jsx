import { useEffect, useRef } from 'react';
import { createSky } from '../lib/sky.js';
import { useTheme } from '../lib/theme.js';

const OPEN_MS = 1800;
const small = () => innerWidth < 700 || (navigator.hardwareConcurrency || 8) <= 4;

// Canvas half of the sky; the colour behind it is plain CSS, so the page still has a sky if the
// canvas or the star file never arrives. `from` is a sidereal angle, `turn` the length of the
// exposure in degrees. With `open` the shutter opens once, then all drawing stops.
export default function Sky({ from, turn, open = false }) {
  const canvas = useRef(null);
  const sky = useRef(null);
  const now = useRef({});
  const { isLight } = useTheme();
  now.current = { from, turn, isLight };

  useEffect(() => {
    let raf = 0, dead = false, ro;
    const paint = (share = 1) => { const n = now.current; sky.current?.draw(n.from, n.turn * share, n.isLight); };
    import('../data/stars.js').then(({ default: text }) => {
      if (dead) return;
      sky.current = createSky(canvas.current, text, { limit: small() ? 5.2 : 6, pole: () => (open ? (innerWidth <= 860 ? 0.66 : 0.7) : 0.5) });
      if (!sky.current) return;
      const still = !open || matchMedia('(prefers-reduced-motion: reduce)').matches;
      const start = performance.now();
      const step = (t) => {
        const u = Math.min(1, Math.max(0, (t - start) / OPEN_MS));
        paint(1 - (1 - u) ** 3);
        if (u < 1) raf = requestAnimationFrame(step);
      };
      if (still) paint(); else raf = requestAnimationFrame(step);
      let first = true;
      ro = new ResizeObserver(() => { if (first) { first = false; return; } cancelAnimationFrame(raf); sky.current.resize(); paint(); });
      ro.observe(canvas.current);
    }).catch(() => {});
    return () => { dead = true; cancelAnimationFrame(raf); ro?.disconnect(); };
  }, [open]);

  useEffect(() => { sky.current?.draw(from, turn, isLight); }, [from, turn, isLight]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
