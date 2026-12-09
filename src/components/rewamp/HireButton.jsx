import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Adapted from Rewamp-UI's BookACallButton. On hover an "A" and a "YOU" circle slide in,
// on click they meet and the button says "Let's talk!". Changes: it reads the site's theme
// tokens instead of watching the <html> class, the circles show Akash's initial, and the
// click hands the button to `onClick` so the mail menu can open beside it.
const smooth = { duration: 0.28, ease: [0.22, 1, 0.36, 1] };
const fade = { duration: 0.2, ease: [0.22, 1, 0.36, 1] };

export default function HireButton({ onClick, label = 'HIRE ME', className = '' }) {
  const [phase, setPhase] = useState('idle'); // idle | hover | active
  const circles = phase !== 'idle';
  const active = phase === 'active';

  return (
    <motion.button
      type="button"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPhase((p) => (p === 'active' ? p : 'hover'))}
      onPointerLeave={() => setPhase('idle')}
      onFocus={() => setPhase((p) => (p === 'active' ? p : 'hover'))}
      onBlur={() => setPhase('idle')}
      onClick={(e) => { setPhase('active'); onClick?.(e.currentTarget); }}
      aria-label="Hire me: choose how to email Akash"
      className={`relative flex h-14 w-[200px] cursor-pointer select-none items-center overflow-hidden rounded-full border border-line bg-surface text-ink shadow-[inset_0_1px_1px_color-mix(in_srgb,var(--ink)_14%,transparent),0_12px_28px_-14px_rgba(0,0,0,.5)] transition-colors ${active ? 'justify-start pl-2 pr-5' : 'justify-center'} ${className}`}
    >
      <AnimatePresence>
        {phase === 'idle' && (
          <motion.span key="label" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            transition={fade} className="absolute text-sm font-semibold tracking-wide">
            {label}
          </motion.span>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {circles && (
          <motion.span key="circles" layout="position" transition={smooth} className="flex items-center" animate={{ gap: active ? 0 : 8 }}>
            <motion.span layout="position" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
              transition={smooth}
              className="relative z-0 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-hot font-display text-[15px] font-extrabold text-on-hot ring-2 ring-bg">
              A
            </motion.span>
            <AnimatePresence initial={false}>
              {!active && (
                <motion.span key="plus" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}
                  transition={fade} className="overflow-hidden text-sm font-medium text-muted">
                  +
                </motion.span>
              )}
            </AnimatePresence>
            <motion.span layout="position" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}
              transition={smooth}
              className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold tracking-wide text-bg ${active ? '-ml-4 ring-2 ring-bg' : ''}`}>
              YOU
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && (
          <motion.span key="talk" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }}
            transition={{ ...fade, delay: 0.05 }} className="ml-3 whitespace-nowrap text-sm font-semibold">
            Let&apos;s talk!
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
