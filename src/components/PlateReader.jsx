import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

// A small number plate reader, after Akash's ANPR research: a scan line sweeps the frame, a box
// locks onto the plate, then the characters are read out one at a time with their scores.
// It plays once on load and again on the button. The plate reads the site's name, not a real
// registration. With reduced motion it shows the finished read straight away.
const SCAN_MS = 1300;
const CHAR_MS = 140;

// Fixed scores per character so a replay reads the same way.
const scoreFor = (i) => (0.9 + ((i * 37) % 9) / 100).toFixed(2);

export default function PlateReader({ plate = 'SALADI DEV', className = '' }) {
  const reduce = useReducedMotion();
  const chars = plate.split('');
  const [phase, setPhase] = useState(reduce ? 'done' : 'idle'); // idle | scan | found | read | done
  const [runId, setRunId] = useState(0);
  const [count, setCount] = useState(reduce ? chars.length : 0);
  const timers = useRef([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const run = useCallback(() => {
    clear();
    if (reduce) { setPhase('done'); setCount(chars.length); return; }
    setPhase('scan'); setCount(0); setRunId((n) => n + 1);
    later(() => setPhase('found'), SCAN_MS);
    later(() => setPhase('read'), SCAN_MS + 450);
    chars.forEach((_, i) => later(() => setCount(i + 1), SCAN_MS + 450 + (i + 1) * CHAR_MS));
    later(() => setPhase('done'), SCAN_MS + 450 + (chars.length + 2) * CHAR_MS);
  }, [reduce, chars.length]);

  useEffect(() => { const t = setTimeout(run, 700); return () => { clearTimeout(t); clear(); }; }, [run]);

  const locked = phase === 'found' || phase === 'read' || phase === 'done';
  const avg = (chars.reduce((s, c, i) => s + (c === ' ' ? 0 : Number(scoreFor(i))), 0) / chars.filter((c) => c !== ' ').length).toFixed(2);

  return (
    <figure className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(120%_90%_at_50%_30%,#1d2026,#0b0c0e_70%)] text-[#f2f2ef] ${className}`}
      aria-label={`Number plate reader reading the plate ${plate}`}>
      {/* Camera texture: fine scanlines and a vignette. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.18] [background:repeating-linear-gradient(0deg,rgba(255,255,255,.08)_0_1px,transparent_1px_3px)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,.7)]" />

      {/* Camera overlay text. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 flex items-center justify-between p-4 font-mono text-[11px] text-white/60">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#ff4d4d] motion-safe:animate-pulse" />cam 01 · anpr
        </span>
        <span>{phase === 'idle' ? 'live' : phase === 'scan' ? 'scanning' : phase === 'done' ? 'plate read' : 'reading'}</span>
      </div>

      {/* The plate, seen at a slight angle like a car in traffic. */}
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center [perspective:900px]">
        <div className="relative [transform:rotateX(10deg)_rotateY(-16deg)_rotateZ(-2deg)]">
          <div className="flex items-stretch overflow-hidden rounded-[6px] border-[3px] border-[#111] bg-[#f7f7f2] shadow-[0_24px_50px_-16px_rgba(0,0,0,.9)]">
            <span className="flex w-7 flex-col items-center justify-end bg-[#1f4fb3] pb-1.5 font-sans text-[8px] font-bold leading-none text-white sm:w-8 sm:text-[9px]">IND</span>
            <span className="whitespace-pre px-3 py-1.5 font-display text-[clamp(26px,4.2vw,46px)] font-extrabold tracking-[0.06em] text-[#111] sm:px-4">
              {plate}
            </span>
          </div>

          {/* The detection box locks on once the scan finds the plate. */}
          <AnimatePresence>
            {locked && (
              <motion.span key="box" initial={{ opacity: 0, scale: 1.25 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
                className="pointer-events-none absolute -inset-3 border-2 border-hot">
                <span className="absolute -top-px left-[-2px] -translate-y-full bg-hot px-1.5 py-0.5 font-mono text-[11px] leading-none text-on-hot">
                  plate 0.98
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Scan line sweeping down the frame. */}
      {phase === 'scan' && (
        <motion.span aria-hidden="true" key={`scan-${runId}`} initial={{ top: '8%' }} animate={{ top: '92%' }} transition={{ duration: SCAN_MS / 1000, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-x-0 h-px bg-hot shadow-[0_0_18px_4px_var(--hot)]" />
      )}

      {/* The read-out, one character at a time. */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <div className="min-w-0 font-mono text-[12px]">
          <p className="text-white/50">read</p>
          <p className="mt-1 flex flex-wrap gap-x-1 gap-y-1" aria-live="off">
            {chars.map((c, i) => (
              <span key={i} className={`inline-flex flex-col items-center transition-opacity duration-150 ${i < count ? 'opacity-100' : 'opacity-0'}`}>
                <span className="text-[17px] font-bold leading-none">{c === ' ' ? ' ' : c}</span>
                <span className="mt-1 text-[9px] text-white/45">{c === ' ' ? '' : scoreFor(i)}</span>
              </span>
            ))}
          </p>
          <p className={`mt-2 text-hot transition-opacity duration-300 ${phase === 'done' ? 'opacity-100' : 'opacity-0'}`}>
            {plate} · {avg}
          </p>
        </div>
        <button type="button" onClick={run} aria-label="Read the plate again"
          className="btn-step grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/10">
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </figure>
  );
}
