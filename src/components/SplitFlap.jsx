import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

// Letters on an airport departures board: each cell flips through a few characters before it
// lands on its own, left to right. Plays once when `play` turns true.
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function Cell({ ch, play, delay }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? ch : ' ');
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce) { setShown(ch); return; }
    if (!play) return;
    let n = 0, t;
    const flips = ch === ' ' ? 0 : 5 + Math.floor(Math.random() * 4);
    const tick = () => {
      n += 1;
      setStep(n);
      if (n > flips) { setShown(ch); return; }
      setShown(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      t = setTimeout(tick, 55);
    };
    t = setTimeout(tick, delay);
    return () => clearTimeout(t);
  }, [play, ch, delay, reduce]);

  return (
    <span className="relative inline-grid h-[1.45em] w-[1.05em] place-items-center overflow-hidden rounded-[3px] bg-[#1b1d21] text-[#f2f2ef] shadow-[inset_0_-1px_0_rgba(255,255,255,.06)]">
      <span key={step} className="flap block">{shown}</span>
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/60" />
    </span>
  );
}

export default function SplitFlap({ text, length, play, offset = 0, className = '' }) {
  const chars = text.toUpperCase().padEnd(length ?? text.length, ' ').split('');
  return (
    <span className={`inline-flex gap-[2px] font-mono ${className}`} aria-label={text}>
      <span aria-hidden="true" className="inline-flex gap-[2px]">
        {chars.map((c, i) => <Cell key={i} ch={c} play={play} delay={offset + i * 45} />)}
      </span>
    </span>
  );
}
