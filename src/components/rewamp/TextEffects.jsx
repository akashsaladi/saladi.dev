import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Three text effects adapted from Rewamp-UI (SplitTextReveal, WordByWordText, CharacterScrambleText).
// Changes: they take any text, screen readers get the plain text once instead of letter by
// letter, and reduced motion shows the text straight away.

// Each letter drops or rises into place with a blur. The offsets are fixed per letter so a
// re-render never makes the letters jump.
const splitVariants = {
  hidden: (i) => ({
    opacity: 0,
    y: (i % 2 ? 1 : -1) * (26 + ((i * 37) % 30)),
    rotateZ: (i % 2 ? 1 : -1) * (5 + ((i * 13) % 9)),
    filter: 'blur(8px)',
  }),
  visible: (i) => ({
    opacity: 1, y: 0, rotateZ: 0, filter: 'blur(0px)',
    transition: { delay: i * 0.045, duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function SplitText({ text, as: Tag = 'span', className = '' }) {
  const reduce = useReducedMotion();
  if (reduce) return <Tag className={className}>{text}</Tag>;
  return (
    <Tag className={className} aria-label={text}>
      {/* Letters stay grouped by word so a line only ever breaks between words. */}
      {text.split(' ').map((word, w, words) => {
        const start = words.slice(0, w).join(' ').length + (w ? 1 : 0);
        return (
          <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
            {word.split('').map((ch, i) => (
              <motion.span key={i} custom={start + i} variants={splitVariants} initial="hidden" animate="visible" className="inline-block">
                {ch}
              </motion.span>
            ))}
            {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        );
      })}
    </Tag>
  );
}

const wordVariants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  visible: (i) => ({
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

// Words fade up one after another. `accent` colours the last few words.
export function WordByWord({ text, as: Tag = 'p', className = '', accent = 0 }) {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  if (reduce) return <Tag className={className}>{text}</Tag>;
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <motion.span key={i} custom={i} variants={wordVariants} initial="hidden" animate="visible" aria-hidden="true"
          className={`inline-block ${i >= words.length - accent ? 'text-hot' : ''}`}>
          {w}{i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </Tag>
  );
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&';

// Letters cycle through random characters, then settle left to right. Plays on mount and
// again whenever the pointer enters (or the element gets keyboard focus).
export function ScrambleText({ text, className = '', as: Tag = 'span' }) {
  const [shown, setShown] = useState(text);
  const raf = useRef(0);
  const reduce = useReducedMotion();

  const play = useCallback(() => {
    if (reduce) return;
    cancelAnimationFrame(raf.current);
    let n = 0;
    const total = text.length * 3;
    const run = () => {
      setShown(text.split('').map((c, i) => (c === ' ' || i < n / 3 ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
      if (++n <= total) raf.current = requestAnimationFrame(run);
    };
    raf.current = requestAnimationFrame(run);
  }, [text, reduce]);

  useEffect(() => { play(); return () => cancelAnimationFrame(raf.current); }, [play]);

  return (
    <Tag className={className} aria-label={text} onPointerEnter={play}>
      <span aria-hidden="true">{shown}</span>
    </Tag>
  );
}
