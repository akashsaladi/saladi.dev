import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

// The site's signature: a detection box like the ones a vision model draws, with corner
// brackets and a small label plus confidence score. The score drifts a little, the way a live
// detector's does, unless motion is reduced.
export default function DetectBox({ label, score = 0.97, children, className = '', live = true }) {
  const reduce = useReducedMotion();
  const [s, setS] = useState(score);

  useEffect(() => {
    if (!live || reduce) return;
    const t = setInterval(() => setS(Math.min(0.99, Math.max(0.9, score + (Math.random() - 0.5) * 0.04))), 1400);
    return () => clearInterval(t);
  }, [live, reduce, score]);

  const corner = 'pointer-events-none absolute h-4 w-4 border-hot';
  return (
    <div className={`relative ${className}`}>
      {children}
      <span aria-hidden="true" className={`${corner} -left-px -top-px border-l-2 border-t-2`} />
      <span aria-hidden="true" className={`${corner} -right-px -top-px border-r-2 border-t-2`} />
      <span aria-hidden="true" className={`${corner} -bottom-px -left-px border-b-2 border-l-2`} />
      <span aria-hidden="true" className={`${corner} -bottom-px -right-px border-b-2 border-r-2`} />
      <span aria-hidden="true" className="pointer-events-none absolute -top-px left-0 -translate-y-full bg-hot px-1.5 py-0.5 font-mono text-[11px] leading-none text-on-hot">
        {label} <span className="tabular-nums">{s.toFixed(2)}</span>
      </span>
    </div>
  );
}
