// Adapted from Rewamp UI's DiagonalCardStack (github.com/palakonweb/Rewamp-UI).
// Changes: it holds this site's photo slots, moves only when you drag it, use the arrow keys or
// pick a card (no autoplay), springs to the nearest card, and jumps with reduced motion.
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ImageSlot from '../ImageSlot.jsx';

export default function PhotoCascade({ photos, className = '' }) {
  const box = useRef(null);
  const start = useRef(null);
  const dragged = useRef(false);
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(900);
  const [at, setAt] = useState(Math.floor(photos.length / 2));
  const [drag, setDrag] = useState(0);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const card = Math.min(400, width * 0.62), stepX = card * 0.62, stepY = card * 0.15;
  const clamp = (n) => Math.min(photos.length - 1, Math.max(0, n));

  const down = (e) => { start.current = e.clientX; dragged.current = false; };
  const move = (e) => {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    if (!dragged.current && Math.abs(dx) > 5) { dragged.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
    if (dragged.current) setDrag(-dx / stepX);
  };
  const up = () => {
    if (dragged.current) setAt((a) => clamp(Math.round(a + drag)));
    setDrag(0); start.current = null;
  };
  const key = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); setAt((a) => clamp(a + (e.key === 'ArrowRight' ? 1 : -1)));
  };

  return (
    <div className={className}>
      <div ref={box} role="group" aria-label="Event photos, use the arrow keys to move" tabIndex={0} onKeyDown={key}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="relative cursor-grab touch-pan-y select-none overflow-hidden rounded-2xl active:cursor-grabbing" style={{ height: card * 0.75 + stepY * 3.4 }}>
        {photos.map((p, i) => {
          const d = i - at - drag;
          return (
            <motion.div key={p.file} className="absolute left-1/2 top-1/2 rounded-2xl shadow-[0_10px_24px_-14px_rgba(0,0,0,.45)]" initial={false}
              style={{ width: card, marginLeft: -card / 2, marginTop: -card * 0.375, zIndex: 20 - Math.round(Math.abs(d) * 2) }}
              animate={{ x: d * stepX, y: d * stepY, scale: 1 - Math.min(Math.abs(d), 3) * 0.08, opacity: Math.abs(d) > 2.6 ? 0 : 1 }}
              transition={reduce || drag ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28 }}
              onClick={() => !dragged.current && setAt(i)}>
              <span className="block rounded-2xl bg-bg">
                <ImageSlot file={p.file} note={p.note} alt={p.note} ratio="4 / 3" className="border border-line" />
              </span>
            </motion.div>
          );
        })}
      </div>
      <p className="mt-3 text-center text-[14px] text-muted" aria-live="polite">{photos[at].note}</p>
    </div>
  );
}
