import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ImageSlot from '../ImageSlot.jsx';

// Adapted from Rewamp-UI's PerspectiveFlipDeck: a fanned 3D stack of cards where the front
// card swings open on its right hinge to show the next one. Changes: each card is an
// ImageSlot (so a missing picture shows its file name), cards carry a caption, it can be
// flipped with the keyboard, and it doesn't auto-play for reduced motion.
export default function PerspectiveFlipDeck({ items, interval = 3200, cardWidth = 300, cardHeight = 188, className = '' }) {
  const n = items.length;
  const [active, setActive] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(560);
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = Math.min(1, Math.max(0.5, width / 440));
  const w = Math.round(cardWidth * scale), h = Math.round(cardHeight * scale);
  const stepX = Math.round(42 * scale), baseX = Math.round(30 * scale), stepY = width < 480 ? 5 : 8;

  const flip = useCallback(() => {
    if (flipping) return;
    setFlipping(true);
    setTimeout(() => { setActive((a) => (a + 1) % n); setFlipping(false); }, 650);
  }, [flipping, n]);

  useEffect(() => {
    if (reduce || paused) return;
    const t = setInterval(flip, interval);
    return () => clearInterval(t);
  }, [reduce, paused, flip, interval]);

  const current = items[active];

  return (
    <div ref={ref} className={`relative flex flex-col items-center ${className}`}
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <button type="button" onClick={flip} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        aria-label={`Showing ${current.caption}. Next card`}
        className="relative flex h-[250px] w-full cursor-pointer select-none items-center justify-center rounded-2xl sm:h-[290px]">
        <span className="relative block" style={{ perspective: 1400, width: w, height: h }}>
          {items.map((card, i) => {
            const slot = (i - active + n) % n;
            const front = slot === 0;
            let s = slot;
            let rotY = 0, opacity = slot > 2 ? 0 : 1 - slot * 0.06, z = 30 - slot * 5, sc;
            if (flipping) {
              if (front) { rotY = 90; opacity = 0; z = 40; }
              else if (slot <= 3) { s = slot - 1; opacity = s > 2 ? 0 : 1 - s * 0.06; z = 30 - s * 5; }
            }
            sc = front && flipping ? 0.98 : 1 - s * 0.035;
            return (
              <motion.span key={card.id} initial={false}
                animate={{ x: baseX - s * stepX, y: -s * stepY, scale: sc, opacity, rotateY: rotY }}
                transition={{ duration: front && flipping ? 0.6 : 0.52, ease: front && flipping ? [0.35, 0.85, 0.45, 1] : [0.34, 1.3, 0.64, 1] }}
                className="absolute inset-0 block"
                style={{ zIndex: z, transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
                aria-hidden={!front}>
                <span className="block h-full w-full overflow-hidden rounded-[20px] border border-line bg-surface"
                  style={{ boxShadow: front && !flipping ? '0 32px 64px -12px rgba(0,0,0,.5), 0 10px 22px -6px rgba(0,0,0,.3)' : '0 18px 36px -10px rgba(0,0,0,.35)' }}>
                  <ImageSlot file={card.file} note={card.note} alt={card.caption} ratio={`${cardWidth} / ${cardHeight}`} rounded="rounded-[20px]" compact={w < 240} className="h-full w-full" />
                </span>
              </motion.span>
            );
          })}
        </span>
      </button>
      <p className="mt-1 font-mono text-[12px] text-muted" aria-live="polite">
        <span className="text-ink">{current.caption}</span> · {active + 1}/{n} · tap to flip
      </p>
    </div>
  );
}
