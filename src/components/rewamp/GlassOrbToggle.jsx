// Adapted from Rewamp UI's GlassOrbToggle (github.com/palakonweb/Rewamp-UI).
// Changes: plain JSX, controlled by the site theme, a `scale` prop so it fits a navbar,
// and it is a real <button> with an accessible label.
import { useRef } from 'react';
import { motion } from 'framer-motion';

const W = 248, H = 78;

export default function GlassOrbToggle({ isLight, onToggle, scale = 0.36, className = '' }) {
  const ref = useRef(null);
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onToggle?.(ref.current)}
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
      aria-pressed={isLight}
      className={`relative shrink-0 cursor-pointer select-none rounded-full ${className}`}
      style={{ width: W * scale, height: H * scale }}
    >
      <span className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})`, width: W, height: H }}>
        <motion.span
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          animate={{
            backgroundColor: isLight ? '#56565E' : '#18181B',
            borderColor: isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)',
            boxShadow: isLight
              ? 'inset 0 3px 8px rgba(0,0,0,0.35), inset 0 -1px 2px rgba(255,255,255,0.2), 0 16px 36px -10px rgba(0,0,0,0.5)'
              : 'inset 0 3px 8px rgba(0,0,0,0.8), inset 0 -1px 2px rgba(255,255,255,0.06), 0 16px 36px -10px rgba(0,0,0,0.6)',
          }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="relative flex h-[78px] w-[248px] items-center justify-between overflow-visible rounded-full border"
        >
          <span className="flex h-full w-[124px] items-center justify-center pl-3">
            <motion.span animate={{ opacity: isLight ? 0.95 : 0, scale: isLight ? 1 : 0.9 }} transition={{ duration: 0.3 }}
              className="font-sans text-[17.5px] font-medium text-white">Dark</motion.span>
          </span>
          <span className="flex h-full w-[124px] items-center justify-center pr-3">
            <motion.span animate={{ opacity: isLight ? 0 : 0.95, scale: isLight ? 0.9 : 1 }} transition={{ duration: 0.3 }}
              className="font-sans text-[17.5px] font-medium text-white">Light</motion.span>
          </span>

          {/* Glass sphere thumb */}
          <motion.span
            animate={{ x: isLight ? 154 : -10 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24, mass: 0.85 }}
            className="pointer-events-none absolute -top-[13px] left-0 z-30 flex h-[104px] w-[104px] items-center justify-center rounded-full"
          >
            <span className="relative h-full w-full overflow-hidden rounded-full shadow-[0_18px_38px_-6px_rgba(0,0,0,0.75),0_0_20px_rgba(255,255,255,0.14)]">
              <span className="absolute inset-0 backdrop-blur-[4px]" />
              <span className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle at 35% 28%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.08) 35%, rgba(0,0,0,0.12) 65%, rgba(0,0,0,0.48) 100%)' }} />
              <span className="absolute inset-0 rounded-full border border-white/40" />
              <span className="absolute left-3 top-2 h-5 w-10 rounded-full" style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.4) 45%, transparent 80%)', transform: 'rotate(-28deg)', filter: 'blur(0.5px)' }} />
              <span className="absolute bottom-2.5 right-3.5 h-6 w-11 rounded-full" style={{ background: 'radial-gradient(ellipse at 50% 80%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 60%, transparent 100%)', transform: 'rotate(-18deg)', filter: 'blur(1.2px)' }} />
              <span className="absolute inset-0 z-10 flex items-center justify-center">
                <motion.span animate={{ opacity: isLight ? 0 : 1, scale: isLight ? 0.4 : 1, rotate: isLight ? 30 : 0 }} transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center">
                  <span className="absolute h-9 w-9 rounded-full bg-white/20 blur-[7px]" />
                  <svg viewBox="0 0 24 24" className="h-[30px] w-[30px] text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.95)]" fill="currentColor" style={{ transform: 'rotate(-38deg)' }}>
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                </motion.span>
                <motion.span animate={{ opacity: isLight ? 1 : 0, scale: isLight ? 1 : 0.4, rotate: isLight ? 0 : -45 }} transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center">
                  <span className="absolute h-11 w-11 rounded-full bg-white/25 blur-[8px]" />
                  <svg viewBox="0 0 40 40" className="h-9 w-9 text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.95)]" fill="currentColor" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                    <circle cx="20" cy="20" r="8" stroke="none" />
                    <path d="M20 4v3.5M20 32.5V36M4 20h3.5M32.5 20H36M8.7 8.7l2.5 2.5M28.8 28.8l2.5 2.5M8.7 31.3l2.5-2.5M28.8 11.2l2.5-2.5" />
                  </svg>
                </motion.span>
              </span>
            </span>
          </motion.span>
        </motion.span>
      </span>
    </button>
  );
}
