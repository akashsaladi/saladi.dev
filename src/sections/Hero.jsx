import { lazy, Suspense } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FileText, Mail } from 'lucide-react';
import SpotlightGrid from '../components/rewamp/SpotlightGrid.jsx';
import GlassOrbToggle from '../components/rewamp/GlassOrbToggle.jsx';
import { SplitText } from '../components/rewamp/TextEffects.jsx';
import DetectBox from '../components/DetectBox.jsx';
import { useMail } from '../components/MailMenu.jsx';
import { useTheme } from '../lib/theme.js';
import { WRAP } from './common.jsx';
import { profile, now } from '../data/profile.js';

// three.js is large, so the orb loads in its own chunk once the page is up.
const Orb = lazy(() => import('../components/rewamp/WireframeRingOrb.jsx'));

export default function Hero() {
  const mail = useMail();
  const { isLight, toggle } = useTheme();
  const reduce = useReducedMotion();
  // The hero enters once on load: name letter by letter, the rest rising in after it.
  const enter = (i) => (reduce ? {} : {
    initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: 0.45 + i * 0.1, ease: [0.2, 0.7, 0.2, 1] },
  });

  return (
    <SpotlightGrid className="min-h-svh" cell={44} radius={320}>
      <section id="top" aria-labelledby="top-h" className="relative flex min-h-svh flex-col">
        <div className={`${WRAP} flex items-center justify-between pt-5`}>
          <a href="#top" className="font-display text-[20px] font-extrabold tracking-tight">saladi<span className="text-hot">.</span>dev</a>
          <div className="flex items-center gap-3">
            <a href="/resume" target="_blank" rel="noopener" className="link-draw text-[14px] font-semibold">Resume</a>
            <span className="sm:hidden"><GlassOrbToggle isLight={isLight} onToggle={toggle} scale={0.3} /></span>
          </div>
        </div>

        <div className={`${WRAP} grid flex-1 items-center gap-10 pb-28 pt-10 lg:grid-cols-12`}>
          <div className="lg:col-span-7">
            <motion.p {...enter(0)} className="mb-6 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] text-muted">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-hot opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-hot" />
              </span>
              Now: {now[0].title.toLowerCase().replace(/^automatic/, 'research on automatic')}
            </motion.p>

            <h1 id="top-h" className="font-display text-[clamp(60px,11vw,156px)] font-extrabold leading-[.88] tracking-[-0.045em]">
              <SplitText text={profile.name} className="block" />
            </h1>

            <motion.p {...enter(1)} className="mt-6 max-w-[34ch] font-serif text-[clamp(24px,2.6vw,34px)] italic leading-[1.15]">
              Computer vision and TinyML for small, offline hardware.
            </motion.p>
            <motion.p {...enter(2)} className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-muted">{profile.intro}</motion.p>

            <motion.ul {...enter(3)} className="mt-6 grid gap-1.5 font-mono text-[13px] sm:grid-cols-1">
              {profile.facts.map((f) => (
                <li key={f} className="flex items-center gap-2"><span className="h-1.5 w-1.5 bg-hot" aria-hidden="true" />{f}</li>
              ))}
            </motion.ul>

            <motion.div {...enter(4)} className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={(e) => mail.open(e.currentTarget)}
                className="btn-step inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-hot px-6 text-[15px] font-bold text-on-hot">
                <Mail className="h-[18px] w-[18px]" aria-hidden="true" />Email me
              </button>
              <a href="/resume" target="_blank" rel="noopener"
                className="btn-step inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-[15px] font-bold hover:bg-raised">
                <FileText className="h-[18px] w-[18px]" aria-hidden="true" />Read the resume
              </a>
            </motion.div>
          </div>

          <motion.div {...enter(2)} className="mx-auto w-full max-w-[460px] lg:col-span-5">
            <DetectBox label="orb" score={0.97} className="aspect-square w-full">
              <Suspense fallback={null}>
                <Orb className="h-full w-full" ringCount={13} />
              </Suspense>
            </DetectBox>
          </motion.div>
        </div>
      </section>
    </SpotlightGrid>
  );
}
