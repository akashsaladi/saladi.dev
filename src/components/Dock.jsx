import { useEffect, useState } from 'react';
import { Home, FolderGit2, FlaskConical, CalendarHeart, Award, Mail, Search } from 'lucide-react';
import GlassOrbToggle from './rewamp/GlassOrbToggle.jsx';
import Glass, { TravellingLens } from './Glass.jsx';
import { useTheme } from '../lib/theme.js';

export const SECTIONS = [
  { id: 'top', label: 'Home', icon: Home },
  { id: 'work', label: 'Projects', icon: FolderGit2 },
  { id: 'research', label: 'Research', icon: FlaskConical },
  { id: 'events', label: 'Events', icon: CalendarHeart },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'contact', label: 'Contact', icon: Mail },
];

// Sections without a button of their own light up the one they belong with.
const PARENT = { highlights: 'work', milestones: 'events', skills: 'certificates' };

// Which section is in the middle of the screen.
function useActiveSection() {
  const [active, setActive] = useState('top');
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(PARENT[e.target.id] || e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    [...SECTIONS.map((s) => s.id), ...Object.keys(PARENT)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return active;
}

// A floating glass dock. A lens slides to the current section and bends the icons it passes
// over; the idea of a pill that follows you is Rewamp-UI's MagneticPillNavbar.
export default function Dock({ onSearch }) {
  const active = useActiveSection();
  const { isLight, toggle } = useTheme();

  return (
    <nav aria-label="Sections"
      className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto flex w-max max-w-[calc(100vw-16px)] items-center gap-1 rounded-full p-1.5">
      <Glass bezel={20} depth={30} blur={4} className="glass-dock" />
      <span className="relative flex items-center gap-1">
      {SECTIONS.map(({ id, label, icon: Icon }) => {
        const on = active === id;
        return (
          <a key={id} href={`#${id}`} aria-label={label} aria-current={on ? 'true' : undefined} data-lens={on ? 'on' : undefined}
            className={`relative flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-[14px] font-semibold transition-colors ${on ? 'text-ink' : 'text-muted hover:text-ink'}`}>
            <Icon className="relative h-[18px] w-[18px] shrink-0" strokeWidth={on ? 2.4 : 1.9} aria-hidden="true" />
            <span className="relative hidden lg:inline">{label}</span>
          </a>
        );
      })}
        <TravellingLens active={active} />
      </span>
      <span className="relative mx-1 h-6 w-px bg-line" aria-hidden="true" />
      <button type="button" onClick={onSearch} aria-label="Search the site (Ctrl K)"
        className="relative grid h-11 w-11 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-ink">
        <Search className="h-[18px] w-[18px]" />
      </button>
      <span className="relative hidden pr-1 sm:block"><GlassOrbToggle isLight={isLight} onToggle={toggle} scale={0.3} /></span>
    </nav>
  );
}
