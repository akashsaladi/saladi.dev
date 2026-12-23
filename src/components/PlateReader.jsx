import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useSeen } from '../lib/useSeen.js';

// A small number plate reader, after Akash's ANPR research: a scan line sweeps the frame, a box
// locks onto the plate, then the characters are read out one at a time with their scores.
// It plays once when it comes on screen and again on the button. The plate reads the site's name, not a real
// registration. With reduced motion it shows the finished read straight away.
const SCAN_MS = 1300;
const CHAR_MS = 140;

// Fixed scores per character so a replay reads the same way.
const scoreFor = (i) => (0.9 + ((i * 37) % 9) / 100).toFixed(2);

export default function PlateReader({ plate = 'SALADI DEV' }) {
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

  useEffect(() => clear, []);
  const box = useSeen(run);

  const locked = phase === 'found' || phase === 'read' || phase === 'done';

  return (
    <figure ref={box} className="plate" aria-label={`Number plate reader reading the plate ${plate}`}>
      <div aria-hidden="true" className="plate-road">
        <div className="plate-metal">
          <span className="plate-ind">IND</span><span className="plate-text">{plate}</span>
          <AnimatePresence>
            {locked && (
              <motion.span key="box" className="plate-box" initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }} />
            )}
          </AnimatePresence>
        </div>
        {phase === 'scan' && (
          <motion.span key={`scan-${runId}`} className="plate-scan" initial={{ y: '0%' }} animate={{ y: '100%' }} transition={{ duration: SCAN_MS / 1000, ease: 'easeInOut' }} />
        )}
      </div>
      <figcaption>
        <span className="plate-read" aria-hidden="true">
          {chars.map((c, i) => <span key={i} className={i < count ? 'is-read' : undefined}><b>{c === ' ' ? '\u00a0' : c}</b><small>{c === ' ' ? '' : scoreFor(i)}</small></span>)}
        </span>
        <button type="button" className="link" onClick={run} disabled={phase !== 'done'}>Read it again</button>
        <span className="small">A drawing of how it reads, with example scores.</span>
      </figcaption>
    </figure>
  );
}
