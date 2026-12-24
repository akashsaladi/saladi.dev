import { Fragment } from 'react';
import { Camera, Cpu, BellRing } from 'lucide-react';
import ImageSlot from '../components/ImageSlot.jsx';
import { slug } from '../components/Palette.jsx';
import { Section, Heading } from './common.jsx';
import { research, pipeline, patent } from '../data/profile.js';

const ICONS = [Camera, Cpu, BellRing];

// The pest detector as a small live diagram: camera, model, alert, with pulses
// running along the links. Pulses rest when motion is reduced.
function Pipeline() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <ol className="flex flex-col items-stretch gap-3 md:flex-row md:items-center md:gap-0">
        {pipeline.map((p, i) => {
          const Icon = ICONS[i];
          return (
            <Fragment key={p.step}>
              <li className="flex flex-1 items-center gap-3 rounded-xl border border-line bg-bg p-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-hot-soft text-hot"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="leading-tight">
                  <span className="block text-[15px] font-bold">{p.step}</span>
                  <span className="block text-[13px] text-muted">{p.detail}</span>
                </span>
              </li>
              {i < pipeline.length - 1 && (
                <li aria-hidden="true" className="relative mx-auto h-6 w-px bg-line md:mx-0 md:h-px md:w-10 md:shrink-0">
                  <span className="absolute left-0 top-0 hidden h-2 w-2 -translate-y-[3.5px] rounded-full bg-hot md:block motion-reduce:hidden"
                    style={{ animation: `run 1.6s ${i * 0.8}s linear infinite` }} />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}

export default function Research() {
  const [lead, ...rest] = research;
  return (
    <Section id="research">
      <Heading id="research" index="03" soft="Vision, edge AI and quantum ML.">Research.</Heading>

      <div className="grid gap-5 lg:grid-cols-12">
        <article id={`research-${slug(lead.title)}`} className="scroll-mt-24 lg:col-span-7">
          <p className="font-mono text-[12px] text-muted">{lead.when} · {lead.where}</p>
          <h3 className="mt-2 font-display text-[clamp(26px,2.8vw,38px)] font-extrabold leading-tight tracking-tight">{lead.title}</h3>
          <p className="mt-1 text-[15px] font-semibold text-hot">{lead.role}</p>
          <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-muted">{lead.points[0]} {lead.points[2]}</p>
          <div className="mt-5 max-w-[56ch] border-l-2 border-hot pl-4">
            <p className="text-[16px] font-semibold leading-snug">{patent.title}</p>
            <p className="mt-1.5 font-mono text-[12px] leading-relaxed text-muted">Patent application no. {patent.number} · Published {patent.published}</p>
          </div>
          <div className="mt-6"><Pipeline /></div>
          <ImageSlot file="tinyml-prototype.jpg" note="The Arduino pest-detection prototype, 16:9" alt="The pest detection prototype" ratio="16 / 9" className="mt-5 border border-line" />
        </article>

        <div className="grid content-start gap-5 lg:col-span-5">
          {rest.map((r) => (
            <article key={r.title} id={`research-${slug(r.title)}`}
              className="scroll-mt-24 rounded-2xl border border-line p-5 transition-transform duration-200 hover:-translate-y-0.5 sm:p-6">
              <p className="font-mono text-[12px] text-muted">{[r.when, r.where].filter(Boolean).join(' · ')}</p>
              <h3 className="mt-2 font-display text-[24px] font-extrabold leading-tight tracking-tight">{r.title}</h3>
              <p className="mt-1 text-[14px] font-semibold text-hot">{r.role}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{r.points[0]}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Topics">
                {r.tags.map((t) => <li key={t} className="rounded-full bg-raised px-2.5 py-1 font-mono text-[12px]">{t}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
