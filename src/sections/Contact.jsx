import { ArrowUpRight } from 'lucide-react';
import HireButton from '../components/rewamp/HireButton.jsx';
import ImageSlot from '../components/ImageSlot.jsx';
import DetectBox from '../components/DetectBox.jsx';
import { useMail } from '../components/MailMenu.jsx';
import { Section, Heading } from './common.jsx';
import { profile, socials } from '../data/profile.js';

export default function Contact() {
  const mail = useMail();
  return (
    <Section id="contact" className="pb-32">
      <Heading id="contact" index="06" soft="Email is the quickest way to reach me.">Contact.</Heading>

      <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <a href={`mailto:${profile.email}`}
            className="link-draw font-display [overflow-wrap:anywhere] text-[clamp(38px,7.4vw,112px)] font-extrabold leading-[.95] tracking-[-0.04em] transition-colors hover:text-hot">
            {profile.email}
          </a>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <HireButton label="Email me" onClick={(el) => mail.open(el)} />
            <a href="/resume" target="_blank" rel="noopener" className="link-draw text-[15px] font-semibold">Read the resume</a>
          </div>

          <ul className="mt-12 grid border-t border-line sm:grid-cols-2">
            {socials.map((s) => (
              <li key={s.label} className="border-b border-line">
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="group flex min-h-14 items-center justify-between gap-3 py-3 pr-2">
                  <span className="text-[16px] font-semibold">{s.label} <span className="font-normal text-muted">{s.handle}</span></span>
                  <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto w-full max-w-[340px] pt-6 lg:col-span-4">
          <DetectBox label="akash" score={0.99}>
            <ImageSlot file={profile.portrait.file} note={profile.portrait.note} alt={`${profile.name}, portrait`} ratio="4 / 5" rounded="rounded-none" />
          </DetectBox>
        </div>
      </div>

      <footer className="mt-20 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[13px] text-muted">
        <span>© {new Date().getFullYear()} {profile.fullName}</span>
        <span className="flex gap-4">
          <a href="#certificates" className="link-draw">Certificates</a>
          <a href="/resume" target="_blank" rel="noopener" className="link-draw">Resume</a>
          <span>Press Ctrl K to search</span>
        </span>
      </footer>
    </Section>
  );
}
