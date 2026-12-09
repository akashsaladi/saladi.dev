import { motion, useReducedMotion } from 'framer-motion';
import { slug } from '../components/Palette.jsx';
import { research, education } from '../data/profile.js';

export default function Research() {
  const reduce = useReducedMotion();
  return (
    <div>
      <h2 className="sr-only">Research</h2>
      {research.map((r) => (
        <motion.article key={r.title} id={slug(r.title)} aria-labelledby={`${slug(r.title)}-t`}
          initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          className="scroll-mt-[120px] border-b border-line px-4 py-4 target:bg-hot-soft">
          <p className="font-mono text-[12px] text-muted">{r.when} · {r.where}</p>
          <h3 id={`${slug(r.title)}-t`} className="mt-1 font-display text-[20px] font-extrabold leading-snug tracking-tight">{r.title}</h3>
          <p className="text-[15px] font-semibold text-hot">{r.role}</p>
          <ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed">
            {r.points.map((t) => <li key={t} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-hot" aria-hidden="true" />{t}</li>)}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Topics">
            {r.tags.map((t) => <li key={t} className="rounded-full bg-raised px-2.5 py-1 font-mono text-[12px]">#{t.replace(/\s+/g, '')}</li>)}
          </ul>
        </motion.article>
      ))}

      <section aria-labelledby="edu" className="px-4 py-5">
        <h3 id="edu" className="font-display text-[20px] font-extrabold">Education</h3>
        <ol className="relative mt-3 grid gap-4 border-l border-line pl-5">
          {education.map((e) => (
            <li key={e.title} className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-hot" aria-hidden="true" />
              <p className="text-[15px] font-bold">{e.title}</p>
              <p className="text-[14px] text-muted">{e.where} · {e.when}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
