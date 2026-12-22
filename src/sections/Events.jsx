import { ArrowUpRight } from 'lucide-react';
import PhotoCascade from '../components/rewamp/PhotoCascade.jsx';
import { Section, Heading } from './common.jsx';
import { events, eventPhotos } from '../data/profile.js';

export default function Events() {
  return (
    <Section id="events">
      <Heading id="events" index="04" soft="The work that needs people.">Events I helped run.</Heading>

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        {events.map((e, i) => (
          <article key={e.id} id={e.id} className={`scroll-mt-24 ${i === 0 ? 'lg:col-span-7' : 'lg:col-span-5 lg:border-l lg:border-line lg:pl-10'}`}>
            <p className="font-mono text-[12px] text-muted">{e.when}</p>
            <h3 className="mt-2 font-display text-[clamp(28px,3.2vw,44px)] font-extrabold leading-none tracking-[-0.03em]">{e.name}</h3>
            <p className="mt-2 text-[15px] font-semibold text-hot">{e.role}</p>
            <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-muted">{e.text}</p>
            {e.stats && (
              <dl className="mt-6 flex gap-10">
                {e.stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse">
                    <dt className="text-[14px] text-muted">{s.label}</dt>
                    <dd className="font-display text-[52px] font-extrabold leading-none tracking-[-0.04em]">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {e.links && (
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
                {e.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold">
                      <span className="link-draw">{l.label}</span><ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      <PhotoCascade photos={eventPhotos} className="mt-14" />
    </Section>
  );
}
