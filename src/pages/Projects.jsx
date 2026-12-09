import { motion, useReducedMotion } from 'framer-motion';
import { Github } from 'lucide-react';
import PerspectiveFlipDeck from '../components/rewamp/PerspectiveFlipDeck.jsx';
import ImageSlot from '../components/ImageSlot.jsx';
import { slug } from '../components/Palette.jsx';
import { projects } from '../data/profile.js';

export default function Projects() {
  const reduce = useReducedMotion();
  return (
    <div>
      <h2 className="sr-only">Projects</h2>
      <div className="border-b border-line px-4 py-4">
        <PerspectiveFlipDeck items={projects.map((p) => ({ id: slug(p.name), file: p.image.file, note: p.image.note, caption: p.name }))} />
      </div>
      {projects.map((p, i) => (
        <motion.article key={p.name} id={slug(p.name)} aria-labelledby={`${slug(p.name)}-t`}
          initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          className="scroll-mt-[120px] border-b border-line px-4 py-4 target:bg-hot-soft">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id={`${slug(p.name)}-t`} className="font-display text-[20px] font-extrabold tracking-tight">
              <span className="mr-2 font-mono text-[12px] font-normal text-muted">{String(i + 1).padStart(2, '0')}</span>{p.name}
            </h3>
            <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on GitHub`}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[13px] transition-colors hover:border-hot hover:text-hot">
              <Github className="h-4 w-4" aria-hidden="true" />GitHub
            </a>
          </div>
          <p className="font-serif text-[19px] italic text-muted">{p.tagline}</p>
          <ImageSlot file={p.image.file} note={p.image.note} alt={p.image.note} ratio="16 / 10" className="mt-3 border border-line" />
          <ul className="mt-3 grid gap-1.5 text-[15px] leading-relaxed">
            {p.points.map((t) => <li key={t} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-hot" aria-hidden="true" />{t}</li>)}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Built with">
            {p.stack.map((s) => <li key={s} className="rounded-full bg-raised px-2.5 py-1 font-mono text-[12px]">{s}</li>)}
          </ul>
        </motion.article>
      ))}
    </div>
  );
}
