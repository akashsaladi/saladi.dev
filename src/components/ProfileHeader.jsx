import { lazy, Suspense } from 'react';
import { MapPin, GraduationCap, CalendarDays, FileText, Mail } from 'lucide-react';
import SpotlightGrid from './rewamp/SpotlightGrid.jsx';
import { SplitText, WordByWord, ScrambleText } from './rewamp/TextEffects.jsx';
import ImageSlot from './ImageSlot.jsx';
import { useMail } from './MailMenu.jsx';
import { profile, socials, posts } from '../data/profile.js';

// three.js is big, so the orb loads in its own chunk after the page is up.
const Orb = lazy(() => import('./rewamp/WireframeRingOrb.jsx'));

// An X-style profile: banner, overlapping avatar, name, handle, bio, details and counts.
export default function ProfileHeader() {
  const mail = useMail();
  return (
    <section aria-label="About Akash">
      {/* The name bar that stays at the top while you scroll, as on X. */}
      <div className="sticky top-0 z-30 hidden h-[53px] items-center gap-6 bg-bg/80 px-4 backdrop-blur-xl md:flex">
        <div className="leading-tight">
          <p className="font-display text-[19px] font-extrabold">{profile.name}</p>
          <p className="text-[13px] text-muted">{posts.length} posts</p>
        </div>
      </div>

      <SpotlightGrid className="h-[150px] bg-surface sm:h-[200px]">
        <div className="absolute inset-0">
          <ImageSlot file={profile.banner.file} alt="" ratio="auto" rounded="" hideMissing className="h-full w-full" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_50%,transparent_30%,var(--surface)_85%)]" />
        <p className="absolute bottom-3 left-4 font-mono text-[11px] tracking-[.08em] text-muted sm:bottom-auto sm:top-4">
          {profile.site} / v2
        </p>
        <Suspense fallback={null}>
          <Orb className="absolute -right-6 top-1/2 h-[220px] w-[220px] -translate-y-1/2 sm:right-4 sm:h-[260px] sm:w-[260px]" />
        </Suspense>
      </SpotlightGrid>

      <div className="px-4">
        <div className="flex items-start justify-between">
          <div className="-mt-[15%] w-[25%] min-w-[84px] max-w-[134px] rounded-full border-4 border-bg bg-bg sm:-mt-[68px]">
            <ImageSlot file={profile.avatar.file} note={profile.avatar.note} alt={`${profile.name}, portrait`} ratio="1 / 1" rounded="rounded-full" compact />
          </div>
          <div className="flex items-center gap-2 pt-3">
            <a href="/resume" target="_blank" rel="noopener" aria-label="Resume (PDF, opens in a new tab)" title="Resume"
              className="grid h-9 w-9 place-items-center rounded-full border border-line transition-colors hover:bg-raised">
              <FileText className="h-[18px] w-[18px]" />
            </a>
            <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`} title="Email"
              className="grid h-9 w-9 place-items-center rounded-full border border-line transition-colors hover:bg-raised">
              <Mail className="h-[18px] w-[18px]" />
            </a>
            <button type="button" onClick={(e) => mail.open(e.currentTarget)}
              className="h-9 cursor-pointer rounded-full bg-ink px-4 text-[15px] font-bold text-bg transition-opacity hover:opacity-85">
              Get in touch
            </button>
          </div>
        </div>

        <div className="mt-3">
          <SplitText as="h1" text={profile.name} className="block font-display text-[26px] font-extrabold leading-tight tracking-tight sm:text-[28px]" />
          <ScrambleText text={`@${profile.handle}`} className="font-mono text-[14px] text-muted" />
        </div>

        <p className="mt-3 text-[15px] font-semibold">{profile.role}</p>
        <WordByWord text={profile.bio} accent={4} className="mt-1 text-[15px] leading-relaxed" />

        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-muted">
          <li className="flex items-center gap-1"><MapPin className="h-[17px] w-[17px]" aria-hidden="true" />{profile.location}</li>
          <li className="flex items-center gap-1"><GraduationCap className="h-[17px] w-[17px]" aria-hidden="true" />SRM University AP</li>
          <li className="flex items-center gap-1"><CalendarDays className="h-[17px] w-[17px]" aria-hidden="true" />{profile.joined}</li>
        </ul>

        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          {profile.stats.map((s) => (
            <li key={s.label}><b className="font-bold">{s.value}</b> <span className="text-muted">{s.label}</span></li>
          ))}
        </ul>

        <ul className="mt-3 flex flex-wrap gap-2 pb-3">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[13px] transition-colors hover:border-hot hover:text-hot">
                <b className="font-semibold">{s.label}</b><span className="text-muted">{s.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
