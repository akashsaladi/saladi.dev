import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Home, FolderGit2, FlaskConical, CalendarClock, Award, Mail, Search } from 'lucide-react';
import GlassOrbToggle from './rewamp/GlassOrbToggle.jsx';
import { useTheme } from '../lib/theme.js';

export const SECTIONS = [
  { id: 'top', label: 'Home', icon: Home },
  { id: 'work', label: 'Projects', icon: FolderGit2 },
  { id: 'research', label: 'Research', icon: FlaskConical },
  { id: 'milestones', label: 'Milestones', icon: CalendarClock },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'contact', label: 'Contact', icon: Mail },
];

// Which section is in the middle of the screen.
function useActiveSection() {
  const [active, setActive] = useState('top');
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return active;
}

// A floating dock at the bottom of the screen. The pill that follows the current section is
// Rewamp-UI's MagneticPillNavbar idea; labels show from tablet width up.
export default function Dock({ onSearch }) {
  const active = useActiveSection();
  const { isLight, toggle } = useTheme();

  return (
    <nav aria-label="Sections"
      className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto flex w-max max-w-[calc(100vw-16px)] items-center gap-1 rounded-full border border-line bg-bg/80 p-1.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,.55)] backdrop-blur-xl">
      {SECTIONS.map(({ id, label, icon: Icon }) => {
        const on = active === id;
        return (
          <a key={id} href={`#${id}`} aria-label={label} aria-current={on ? 'true' : undefined}
            className={`relative flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-[14px] font-semibold transition-colors ${on ? 'text-bg' : 'text-muted hover:text-ink'}`}>
            {on && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 30 }} />}
            <Icon className="relative h-[18px] w-[18px] shrink-0" strokeWidth={on ? 2.4 : 1.9} aria-hidden="true" />
            <span className="relative hidden lg:inline">{label}</span>
          </a>
        );
      })}
      <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />
      <button type="button" onClick={onSearch} aria-label="Search the site (Ctrl K)"
        className="grid h-11 w-11 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-ink">
        <Search className="h-[18px] w-[18px]" />
      </button>
      <span className="hidden pr-1 sm:block"><GlassOrbToggle isLight={isLight} onToggle={toggle} scale={0.3} /></span>
    </nav>
  );
}
