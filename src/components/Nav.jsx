import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Search } from 'lucide-react';
import Glass from './Glass.jsx';
import GlassOrbToggle from './rewamp/GlassOrbToggle.jsx';
import { useMail } from './MailMenu.jsx';
import { useTheme } from '../lib/theme.js';

export const STOPS = [
  { stop: 'clouds', id: 'top', label: 'Hello' },
  { stop: 'field', id: 'work-pest-detector', label: 'Pest detector' },
  { stop: 'road', id: 'work-number-plate-reader', label: 'Plate reader' },
  { stop: 'desk', id: 'work-job-desk', label: 'Job Desk' },
  { stop: 'quantum', id: 'fall-fest', label: 'Fall Fest' },
  { stop: 'night', id: 'about', label: 'About' },
];

// One bar of glass. On the film page the sun rides along its top edge and the clock keeps the hour.
export default function Nav({ onSearch, page }) {
  const mail = useMail(), { isLight, toggle } = useTheme(), sheet = useRef(null), film = page !== 'projects';
  const close = () => sheet.current?.hidePopover?.();
  const links = (big) => (
    <>
      {(film || big) && STOPS.map((s) => <Link key={s.id} to={`/portfolio#${s.id}`} data-stop={big ? undefined : s.stop} onClick={close}>{s.label}</Link>)}
      {!film && !big && <Link to="/portfolio">Back to the film</Link>}
      <Link to="/projects" aria-current={film ? undefined : 'page'} onClick={close}>All projects</Link>
      {big && <Link to="/portfolio#contact" onClick={close}>Contact</Link>}
    </>
  );
  return (
    <header className="nav" data-film={film || undefined}>
      <Glass bezel={20} depth={26} blur={3} split={0} className="glass-bar" />
      {film && <span className="nav-sun" aria-hidden="true"><i /></span>}
      <a href="/" className="nav-home" aria-label="saladi.dev, back to the front page">saladi.dev</a>
      <nav aria-label="Sections" className="nav-links">{links(false)}</nav>
      <span className="nav-tools">
        {film ? <span className="nav-clock" aria-hidden="true">05:54</span> : <GlassOrbToggle isLight={isLight} onToggle={toggle} scale={0.32} className="nav-orb" />}
        <button type="button" onClick={onSearch} aria-label="Search the site (Ctrl K)"><Search aria-hidden="true" /></button>
        <button type="button" onClick={(e) => mail.open(e.currentTarget)} aria-label="Email me"><Mail aria-hidden="true" /></button>
        <button type="button" className="nav-menu" popoverTarget="sections">Menu</button>
      </span>
      <nav ref={sheet} id="sections" popover="auto" aria-label="All sections" className="nav-sheet">{links(true)}</nav>
    </header>
  );
}
