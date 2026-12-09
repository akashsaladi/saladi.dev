import { useRef } from 'react';
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

// Adapted from Rewamp-UI's VelocityMarqueeText: a row of text that scrolls on its own and
// speeds up while you drag across it. Changes: it takes a list of items, the size is set by
// the caller, it works with touch, it can be paused, and it stands still for reduced motion.
const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

function Row({ items, baseVelocity, boost, className, paused }) {
  const base = useMotionValue(0);
  const x = useTransform(base, (v) => `${wrap(-25, -50, v)}%`);
  const dir = baseVelocity < 0 ? -1 : 1;
  const reduce = useReducedMotion();

  useAnimationFrame((_, delta) => {
    if (reduce || paused) return;
    let by = dir * Math.abs(baseVelocity) * (delta / 1000);
    by += by * Math.abs(boost.get());
    base.set(base.get() + by);
  });

  const run = (
    <span className="flex shrink-0 items-center gap-6 pr-6">
      {items.map((it) => (
        <span key={it} className="flex items-center gap-6">
          {it}<span className="text-hot" aria-hidden="true">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="flex overflow-hidden whitespace-nowrap">
      <motion.div className={`flex whitespace-nowrap ${className}`} style={{ x }}>
        {run}{run}{run}{run}
      </motion.div>
    </div>
  );
}

export default function VelocityMarquee({ rows, className = '', paused = false }) {
  const boost = useSpring(0, { damping: 50, stiffness: 400 });
  const last = useRef(null);

  const move = (e) => {
    if (last.current === null) return;
    boost.set(Math.min(12, Math.abs(e.clientX - last.current) * 0.1));
    last.current = e.clientX;
  };
  const down = (e) => { last.current = e.clientX; };
  const up = () => { last.current = null; boost.set(0); };

  return (
    <div className="cursor-grab select-none active:cursor-grabbing" onPointerDown={down} onPointerMove={move}
      onPointerUp={up} onPointerLeave={up} onPointerCancel={up}>
      <p className="sr-only">{rows.flat().join(', ')}</p>
      <div aria-hidden="true" className="flex flex-col gap-2">
        {rows.map((items, i) => (
          <Row key={i} items={items} baseVelocity={i % 2 ? 2 : -2} boost={boost} className={className} paused={paused} />
        ))}
      </div>
    </div>
  );
}
