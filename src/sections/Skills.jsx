import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import VelocityMarquee from '../components/rewamp/VelocityMarquee.jsx';
import { Section, Heading } from './common.jsx';
import { skills, education } from '../data/profile.js';

export default function Skills() {
  const [paused, setPaused] = useState(false);
  return (
    <section id="skills" aria-labelledby="skills-h" className="flex min-h-svh flex-col justify-center overflow-hidden py-24">
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <Heading id="skills" index="05" soft="Drag the rows to speed them up.">Skills and tools.</Heading>
      </div>

      <div className="relative border-y border-line py-6">
        <VelocityMarquee paused={paused}
          rows={[skills.slice(0, 2).flatMap((g) => g.items), skills.slice(2).flatMap((g) => g.items)]}
          className="font-display text-[clamp(48px,8vw,120px)] font-extrabold leading-[1.05] tracking-[-0.04em]" />
        <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? 'Play the moving rows' : 'Pause the moving rows'}
          className="btn-step absolute bottom-3 right-5 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-line bg-bg sm:right-8">
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>

      <div className="mx-auto mt-12 grid w-full max-w-[1240px] gap-10 px-5 sm:px-8 lg:grid-cols-12">
        <dl className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {skills.map((g) => (
            <div key={g.group}>
              <dt className="font-mono text-[12px] text-muted">{g.group}</dt>
              <dd className="mt-1 text-[16px]">{g.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
        <div className="lg:col-span-5">
          <h3 className="font-mono text-[12px] text-muted">Education</h3>
          <ol className="mt-2 grid gap-3">
            {education.map((e) => (
              <li key={e.title} className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                <span><span className="block text-[16px] font-semibold">{e.title}</span><span className="text-[14px] text-muted">{e.where}</span></span>
                <span className="shrink-0 font-mono text-[12px] text-muted">{e.when}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
