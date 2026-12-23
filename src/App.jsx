import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Palette, { usePaletteHotkey } from './components/Palette.jsx';
import { MailProvider } from './components/MailMenu.jsx';
import Nav from './components/Nav.jsx';
import Hero from './sections/Hero.jsx';
import Work from './sections/Work.jsx';
import Events from './sections/Events.jsx';
import Research from './sections/Research.jsx';
import Index from './sections/Index.jsx';
import Record from './sections/Record.jsx';
import Contact from './sections/Contact.jsx';
import NotFound from './pages/NotFound.jsx';
import { siderealDeg } from './lib/sky.js';
import { profile } from './data/profile.js';

// The sky at the top starts from the moment the page was opened.
const FROM = siderealDeg(performance.timeOrigin);

// Old addresses from the first site and the X-style draft still land on the right section.
const PATHS = { '/portfolio': null, '/projects': 'projects', '/research': 'research', '/events': 'events', '/certifications': 'certificates', '/contact': 'contact' };

// Scroll to /portfolio#id (or an old path's section) and light the item up for a moment.
function useJump() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const id = hash ? decodeURIComponent(hash.slice(1)) : PATHS[pathname.replace(/\/$/, '')];
    if (!id) return;
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      // Keyboard and screen reader users carry on from here, not from the top.
      if (!el.matches('a, button, input')) el.tabIndex = -1;
      el.focus({ preventScroll: true });
      if (el.tagName !== 'SECTION') {
        el.setAttribute('data-flash', '');
        setTimeout(() => el.removeAttribute('data-flash'), 1800);
      }
    }, 80);
    return () => clearTimeout(t);
  }, [pathname, hash, key]);
}

function Site() {
  const [search, setSearch] = useState(false);
  const { pathname } = useLocation();
  usePaletteHotkey(setSearch);
  useJump();
  const openSearch = useCallback(() => setSearch(true), []);
  const known = pathname.replace(/\/$/, '') in PATHS;

  useEffect(() => {
    if (known) document.title = `${profile.name} · web, vision and quantum`;
  }, [known]);

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      {known ? (
        <>
          <Nav onSearch={openSearch} />
          <Hero from={FROM} />
          <main id="main">
            <Work />
            <Events />
            <Research />
            <div className="plate-ground">
              <Index />
              <Record />
            </div>
          </main>
          <Contact />
        </>
      ) : (
        <NotFound onSearch={openSearch} />
      )}
      <Palette open={search} onClose={() => setSearch(false)} />
    </>
  );
}

export default function App() {
  return (
    <MailProvider>
      <Site />
    </MailProvider>
  );
}
