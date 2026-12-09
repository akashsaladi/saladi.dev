import { ArrowUpRight, BadgeCheck } from 'lucide-react';
import { slug } from '../components/Palette.jsx';
import { Section, Heading } from './common.jsx';
import { certifications } from '../data/profile.js';

// Badges without a certificate scan get a tile in the issuer's colours.
const TONES = {
  oracle: 'bg-[#c74634] text-white',
  google: 'bg-[linear-gradient(135deg,#4285f4,#34a853_45%,#fbbc05_75%,#ea4335)] text-white',
};

export default function Certificates() {
  return (
    <Section id="certificates">
      <Heading id="certificates" index="04" soft="Each one links to its proof.">Certificates.</Heading>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((c, i) => (
          <li key={c.title} className={i === 0 ? 'lg:col-span-2 lg:row-span-1' : ''}>
            <a id={`cert-${slug(c.title)}`} href={c.href} target="_blank" rel="noopener noreferrer"
              className="group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-hot">
              <div className={`relative overflow-hidden bg-raised ${i === 0 ? 'aspect-[16/7]' : 'aspect-[16/10]'}`}>
                {c.thumb ? (
                  <img src={c.thumb} alt={`${c.title} certificate`} loading="lazy" decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <div className={`flex h-full w-full flex-col justify-between p-5 ${TONES[c.tone] || 'bg-ink text-bg'}`}>
                    <BadgeCheck className="h-7 w-7" aria-hidden="true" />
                    <p className="font-display text-[clamp(26px,3vw,40px)] font-extrabold leading-none tracking-tight">{c.mono}</p>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[12px] text-muted">{c.issuer} · {c.year}</p>
                <h3 className="mt-1.5 text-[16px] font-bold leading-snug">{c.title}</h3>
                {c.note && <p className="mt-1 text-[14px] text-muted">{c.note}</p>}
                <span className="mt-auto flex items-center gap-1 pt-4 text-[14px] font-semibold text-hot">
                  {c.cta}<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
