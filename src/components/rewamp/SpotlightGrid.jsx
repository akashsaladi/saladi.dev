import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';

// Adapted from Rewamp-UI's SpotlightGrid: a faint grid that lights up under a torch that
// follows the pointer. Changes: it wraps any content, and the grid and glow use the theme's
// ink and accent colours so it works in light and dark.
const grid = (alpha) =>
  `linear-gradient(color-mix(in srgb, var(--ink) ${alpha}%, transparent) 1px, transparent 1px),` +
  `linear-gradient(90deg, color-mix(in srgb, var(--ink) ${alpha}%, transparent) 1px, transparent 1px)`;

export default function SpotlightGrid({ children, className = '', cell = 32, radius = 260 }) {
  const ref = useRef(null);
  const mx = useMotionValue(-1000), my = useMotionValue(-1000);
  const x = useSpring(mx, { stiffness: 50, damping: 20 });
  const y = useSpring(my, { stiffness: 50, damping: 20 });
  const mask = useMotionTemplate`radial-gradient(${radius}px circle at ${x}px ${y}px, black 0%, transparent 100%)`;

  const onMove = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const onLeave = () => { mx.set(-1000); my.set(-1000); };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`group relative overflow-hidden ${className}`}>
      <div className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: grid(100), backgroundSize: `${cell}px ${cell}px` }} />
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ backgroundImage: grid(35), backgroundSize: `${cell}px ${cell}px`, WebkitMaskImage: mask, maskImage: mask }}
      >
        <motion.div className="absolute inset-0 bg-hot/15" style={{ WebkitMaskImage: mask, maskImage: mask }} />
      </motion.div>
      {children}
    </div>
  );
}
