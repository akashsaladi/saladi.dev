import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck } from 'lucide-react';
import { slug } from '../components/Palette.jsx';
import { certifications } from '../data/profile.js';

// Badges without a certificate image get a lettered tile in the issuer's colours.
const TONES = {
  oracle: 'bg-[#c74634] text-white',
  google: 'bg-[linear-gradient(135deg,#4285f4,#34a853_45%,#fbbc05_75%,#ea4335)] text-white',
};

export default function Certifications() {
  const reduce = useReducedMotion();
  return (
    <div>
      <h2 className="sr-only">Certifications</h2>
      <p className="border-b border-line px-4 py-3 text-[14px] text-muted">
        {certifications.length} certifications. Badges link to Oracle and Credly, where they can be checked.
      </p>
      <div className="grid gap-3 p-4 sm:grid-cols-2">
        {certifications.map((c, i) => (
          <motion.a key={c.title} id={slug(c.title)} href={c.href} target="_blank" rel="noopener noreferrer"
            initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: (i % 2) * 0.06, ease: [0.2, 0.7, 0.2, 1] }}
            className="group flex scroll-mt-[120px] flex-col overflow-hidden rounded-2xl border border-line transition-colors hover:border-hot target:border-hot">
            <div className="relative aspect-[16/10] overflow-hidden bg-raised">
              {c.thumb ? (
                <img src={c.thumb} alt={`${c.title} certificate`} loading="lazy" decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              ) : (
                <div className={`flex h-full w-full flex-col justify-between p-4 ${TONES[c.tone] || 'bg-ink text-bg'}`}>
                  <BadgeCheck className="h-7 w-7" aria-hidden="true" />
                  <p className="font-display text-[26px] font-extrabold leading-none tracking-tight">{c.mono}</p>
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="font-mono text-[11.5px] text-muted">{c.issuer} · {c.year}</p>
              <h3 className="mt-1 text-[15px] font-bold leading-snug">{c.title}</h3>
              {c.note && <p className="mt-1 text-[13px] text-muted">{c.note}</p>}
              <span className="mt-auto flex items-center gap-1 pt-3 text-[13px] font-semibold text-hot">
                {c.cta}<ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </span>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
