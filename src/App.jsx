import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Palette, { usePaletteHotkey } from './components/Palette.jsx';
import { MailProvider } from './components/MailMenu.jsx';
import Nav from './components/Nav.jsx';
import Hero from './sections/Hero.jsx';
import Experience from './sections/Experience.jsx';
import Events from './sections/Events.jsx';
import Certificates from './sections/Certificates.jsx';
import Contact from './sections/Contact.jsx';
import ProjectsPage from './pages/Projects.jsx';
import NotFound from './pages/NotFound.jsx';
import { profile } from './data/profile.js';

// Old addresses from the first site and the X-style draft still land on the right section.
const PATHS = { '/portfolio': null, '/projects': null, '/research': 'research', '/events': 'events', '/certifications': 'certificates', '/contact': 'contact' };

// Scroll to /portfolio#id (or an old path's section) and light the item up for a moment.
function useJump() {
  const { pathname, hash, key } = useLocation();
  const nav = useNavigate();
  useEffect(() => {
    const id = hash ? decodeURIComponent(hash.slice(1)) : PATHS[pathname.replace(/\/$/, '')];
    if (!id) { scrollTo(0, 0); return; }
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) {
        // The work lives on /projects; older links pointed at the main page.
        if (/^(work|research|highlights|projects)/.test(id) && !pathname.startsWith('/projects')) nav(`/projects${/-|high/.test(id) ? `#${id}` : id === 'research' ? '#research' : ''}`, { replace: true });
        return;
      }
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
  }, [pathname, hash, key, nav]);
}

function Site() {
  const [search, setSearch] = useState(false);
  const { pathname } = useLocation();
  usePaletteHotkey(setSearch);
  useJump();
  const openSearch = useCallback(() => setSearch(true), []);
  const path = pathname.replace(/\/$/, ''), known = path in PATHS, all = path === '/projects';

  useEffect(() => {
    if (known) document.title = all ? `Projects · ${profile.name}` : `${profile.name} · web, vision and quantum`;
  }, [known, all]);

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      {known ? (
        <>
          <Nav key={all ? 'all' : 'main'} onSearch={openSearch} page={all ? 'projects' : ''} />
          {all ? <main id="main"><ProjectsPage /></main> : (
          <>
          <Hero />
          <main id="main">
            <Experience />
            <Events />
            <Certificates />
          </main>
          <Contact />
          </>
          )}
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
