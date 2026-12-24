import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import Glass, { TravellingLens } from './Glass.jsx';
import GlassOrbToggle from './rewamp/GlassOrbToggle.jsx';
import { useTheme } from '../lib/theme.js';

export const SECTIONS = [
  { id: 'projects', label: 'Projects', to: '/projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'events', label: 'Events' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

function useActive() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    ['top', ...SECTIONS.map((s) => s.id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return active;
}

export default function Nav({ onSearch, page }) {
  const seen = useActive(), active = page || seen;
  const { isLight, toggle } = useTheme(), menu = useRef(null);
  const links = SECTIONS.map((s) => (
    <Link key={s.id} to={s.to || `/portfolio#${s.id}`} data-lens={active === s.id ? 'on' : undefined} aria-current={active === s.id ? 'true' : undefined} onClick={() => menu.current?.hidePopover?.()}>{s.label}</Link>
  ));
  return (
    // One bar of liquid glass: the stars, the leaf and the lists bend as they pass under it.
    <header className="nav">
      <Glass bezel={24} depth={34} blur={2.6} split={0} className="glass-bar" />
      <a href="/" className="nav-home" aria-label="saladi.dev, back to the front page">saladi.dev</a>
      <nav aria-label="Sections" className="nav-links">{links}<TravellingLens active={active} /></nav>
      <span className="nav-tools">
        <button type="button" onClick={onSearch} aria-label="Search the site (Ctrl K)"><Search aria-hidden="true" /></button>
        <GlassOrbToggle isLight={isLight} onToggle={toggle} scale={0.32} className="nav-orb" />
        <button type="button" className="nav-menu" popoverTarget="sections">Menu</button>
      </span>
      <nav ref={menu} id="sections" popover="auto" aria-label="All sections" className="nav-sheet">{links}</nav>
    </header>
  );
}
