import { ArrowDown, ArrowUpRight } from 'lucide-react';
import GlassDrag from '../components/GlassDrag.jsx';
import BellCircuit from '../components/BellCircuit.jsx';
import { Section, Heading } from './common.jsx';
import { highlights } from '../data/profile.js';

// The JobDesk mark, from its own brand kit.
const JobDeskMark = () => (
  <span className="flex h-full items-center justify-center" aria-hidden="true">
    <svg viewBox="0 0 300 238" className="w-[min(58%,340px)]" fill="currentColor">
      <path fillRule="evenodd" d="M113 0L223 0C268 0 300 36 300 83L300 155C300 202 273 238 223 238L78 238C31 238 0 204 0 156L0 139L39 139L39 154C39 178 53 197 76 197C98 197 113 178 113 152L113 0ZM149 35L221 35C249 35 265 60 265 95L265 150C265 181 248 202 221 202L149 202Z" />
      <path d="M145 125L244 125L244 138L145 138ZM217 130L230 130L230 208L217 208Z" />
    </svg>
  </span>
);

const VISUAL = {
  'work-job-desk': <GlassDrag at={[0.72, 0.62]} back="bg-ink text-bg" className="h-[340px] rounded-2xl sm:h-[430px]"><JobDeskMark /></GlassDrag>,
  'fall-fest': <BellCircuit className="min-h-[340px] rounded-2xl sm:min-h-[430px]" />,
};

function Links({ links }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
      {links.map((l) => {
        const here = l.href.startsWith('#'), Icon = here ? ArrowDown : ArrowUpRight;
        return (
          <li key={l.href}>
            <a href={l.href} {...(here ? {} : { target: '_blank', rel: 'noopener noreferrer' })} className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold">
              <span className="link-draw">{l.label}</span><Icon className="h-4 w-4" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export default function Highlights() {
  return (
    <Section id="highlights">
      <Heading id="highlights" index="01" soft="An app and a festival.">Start here.</Heading>
      <div className="grid gap-20 sm:gap-24">
        {highlights.map((h, i) => (
          <article key={h.id} id={h.id} className="grid scroll-mt-24 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className={`min-w-0 lg:col-span-7 ${i % 2 ? 'lg:order-2' : ''}`}>
              {VISUAL[h.id]}
              <p className="mt-3 text-[13px] text-muted">{h.caption}</p>
            </div>
            <div className="lg:col-span-5">
              <h3 className="font-display text-[clamp(38px,4.6vw,64px)] font-extrabold leading-[.95] tracking-[-0.035em]">{h.name}</h3>
              <p className="mt-3 text-[16px] font-semibold text-hot">{h.role}</p>
              <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-muted">{h.text}</p>
              <ul className="mt-5 grid gap-2.5">
                {h.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px] leading-relaxed"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-hot" aria-hidden="true" />{p}</li>
                ))}
              </ul>
              {h.stack && <p className="mt-5 font-mono text-[12px] text-muted">{h.stack.join(' · ')}</p>}
              <Links links={h.links} />
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
