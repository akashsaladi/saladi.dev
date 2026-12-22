import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Palette, { usePaletteHotkey } from './components/Palette.jsx';
import { MailProvider } from './components/MailMenu.jsx';
import Dock from './components/Dock.jsx';
import Hero from './sections/Hero.jsx';
import Work from './sections/Work.jsx';
import Highlights from './sections/Highlights.jsx';
import Events from './sections/Events.jsx';
import Research from './sections/Research.jsx';
import Milestones from './sections/Milestones.jsx';
import Certificates from './sections/Certificates.jsx';
import Skills from './sections/Skills.jsx';
import Contact from './sections/Contact.jsx';
import NotFound from './pages/NotFound.jsx';
import { profile } from './data/profile.js';

// Old addresses from the first site and the X-style draft still land on the right section.
const PATHS = { '/portfolio': null, '/projects': 'work', '/research': 'research', '/events': 'events', '/certifications': 'certificates', '/contact': 'contact' };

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
      <a href="#main" className="sr-only z-[70] rounded-full bg-hot px-4 py-2 font-bold text-on-hot focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      {known ? (
        <>
          <Hero />
          <main id="main">
            <Highlights />
            <Work />
            <Research />
            <Events />
            <Milestones />
            <Certificates />
            <Skills />
            <Contact />
          </main>
          <Dock onSearch={openSearch} />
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
