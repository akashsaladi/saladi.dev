import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import ImageSlot from '../components/ImageSlot.jsx';
import DetectBox from '../components/DetectBox.jsx';
import { slug } from '../components/Palette.jsx';
import { Section, Heading } from './common.jsx';
import { projects } from '../data/profile.js';

// Projects as a big list. With a mouse, hovering a row floats its picture beside the cursor
// inside a detection box. On touch screens each row shows its picture inline instead.
export default function Work() {
  const [hover, setHover] = useState(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 }), sy = useSpring(y, { stiffness: 260, damping: 28 });
  const list = useRef(null);

  const move = (e) => { x.set(e.clientX + 24); y.set(e.clientY - 120); };
  const current = projects.find((p) => p.name === hover);

  return (
    <Section id="work">
      <Heading id="work" index="01" soft="Four I can show you.">Projects I built.</Heading>

      <ol ref={list} onPointerMove={move} onPointerLeave={() => setHover(null)} className="border-b border-line">
        {projects.map((p, i) => (
          <li key={p.name} id={`work-${slug(p.name)}`} className="scroll-mt-24 border-t border-line">
            <a href={p.href} target="_blank" rel="noopener noreferrer"
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(p.name)}
              onFocus={() => setHover(null)}
              className="group grid gap-x-6 gap-y-3 py-6 sm:grid-cols-12 sm:items-baseline">
              <span className="font-mono text-[12px] text-muted sm:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span className="sm:col-span-5">
                <span className="block font-display text-[clamp(28px,3.6vw,48px)] font-extrabold leading-none tracking-[-0.03em] transition-colors group-hover:text-hot">
                  {p.name}
                </span>
                <span className="mt-1 block font-serif text-[20px] italic text-muted">{p.tagline}</span>
              </span>
              <span className="text-[15px] leading-relaxed text-muted sm:col-span-5">{p.points[0]}</span>
              <span className="flex items-center justify-between gap-3 sm:col-span-1 sm:justify-end">
                <span className="font-mono text-[12px] text-muted sm:hidden">{p.stack.join(' · ')}</span>
                <ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-label="Open on GitHub" />
              </span>
              <span className="hidden font-mono text-[12px] text-muted sm:col-span-11 sm:col-start-2 sm:block">{p.stack.join(' · ')}</span>
              <span className="pointer-fine:hidden sm:col-span-12">
                <ImageSlot file={p.image.file} note={p.image.note} alt={p.image.note} ratio="16 / 10" className="border border-line" />
              </span>
            </a>
          </li>
        ))}
      </ol>

      {/* The floating preview, mouse only. */}
      <AnimatePresence>
        {current && (
          <motion.div key="preview" aria-hidden="true"
            initial={reduce ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            style={{ x: sx, y: sy }}
            className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[340px] pointer-fine:block">
            <DetectBox label={slug(current.name)} score={0.94} live={false}>
              <ImageSlot key={current.name} file={current.image.file} note={current.image.note} ratio="16 / 10" rounded="rounded-none" className="bg-surface" />
            </DetectBox>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
