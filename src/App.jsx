import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Palette, { usePaletteHotkey } from './components/Palette.jsx';
import { MailProvider } from './components/MailMenu.jsx';
import Nav from './components/Nav.jsx';
import Film from './film/Film.jsx';
import { Desk, Field, Hello, Quantum, Road } from './sections/Chapters.jsx';
import Night from './sections/Night.jsx';
import ProjectsPage from './pages/Projects.jsx';
import NotFound from './pages/NotFound.jsx';
import { profile, projects } from './data/profile.js';

// Old addresses from the earlier sites still land on the right place.
const PATHS = { '/portfolio': null, '/projects': null, '/research': 'research', '/events': 'events', '/certifications': 'certificates', '/contact': 'contact' };
const IN_FILM = new Set(['research', 'highlights', 'work-pest-detector', 'work-number-plate-reader', 'work-job-desk', 'work-quantum-anomaly-detection', ...projects.filter((p) => p.above).map((p) => p.above.slice(1))]);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Move to a height. A short way scrolls; a long way goes through a quick blink of sky, so nobody has
// to sit through the whole film to reach the end of it.
function travel(y, then = () => {}) {
  const far = Math.abs(y - scrollY) > innerHeight * 1.6, veil = document.querySelector('.veil');
  if (!far || calm() || !veil) { scrollTo({ top: y, behavior: calm() || !far ? 'auto' : 'smooth' }); then(); return; }
  veil.dataset.on = ''; setTimeout(() => { scrollTo({ top: y, behavior: 'instant' }); then(); setTimeout(() => { delete veil.dataset.on; }, 90); }, 230);
}

function useJump() {
  const { pathname, hash, key } = useLocation(), nav = useNavigate();
  useEffect(() => {
    const path = pathname.replace(/\/$/, ''), id = hash ? decodeURIComponent(hash.slice(1)) : PATHS[path];
    if (!id) { scrollTo(0, 0); return; }
    if (id === 'projects') { nav('/projects', { replace: true }); return; }
    if (path === '/projects' && IN_FILM.has(id)) { nav(`/portfolio#${id}`, { replace: true }); return; }
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) { if (/^work-/.test(id) && path !== '/projects') nav(`/projects#${id}`, { replace: true }); return; }
      const clear = el.classList.contains('anchor') ? 0 : 110;
      const goal = () => Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - clear)), first = goal();
      travel(first, () => {
        // Coming from the other page, pictures and fonts can still move things. Settle once if so.
        setTimeout(() => { if (Math.abs(scrollY - first) < 4 && Math.abs(goal() - first) > 24) scrollTo({ top: goal(), behavior: 'instant' }); }, 700);
        // Keyboard and screen reader users carry on from here, not from the top.
        if (!el.matches('a, button, input')) el.tabIndex = -1;
        el.focus({ preventScroll: true });
        if (/^(cert-|ngis|work-)/.test(id) && !el.classList.contains('anchor')) { el.setAttribute('data-flash', ''); setTimeout(() => el.removeAttribute('data-flash'), 1800); }
      });
    }, 90);
    return () => clearTimeout(t);
  }, [pathname, hash, key, nav]);
}

function FilmPage() {
  const film = useRef(null), [said, setSaid] = useState({}), [still, setStill] = useState(false);
  const onEvent = useCallback((chapter, name, data) => setSaid((s) => ({ ...s, [name]: data || true, ...(name === 'ready' && { waiting: false, sent: false }) })), []);
  const act = useCallback((id, name) => { if (name === 'scan') setSaid((s) => ({ ...s, found: null })); if (name === 'read') setSaid((s) => ({ ...s, plate: null })); if (name === 'submit') setSaid((s) => ({ ...s, sent: false })); film.current?.act(id, name); }, []);
  const go = useCallback((section, words) => scrollTo({ top: section.offsetTop + section.offsetHeight * (+words.dataset.from + 0.12), behavior: 'instant' }), []);
  const all = { go, act, said, still };
  return (
    <>
      <Film filmRef={film} onEvent={onEvent} onStill={setStill} />
      <main id="main" className="reel"><Hello {...all} /><Field {...all} /><Road {...all} /><Desk {...all} /><Quantum {...all} /><Night /></main>
      <div className="veil" aria-hidden="true" />
    </>
  );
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
    document.documentElement.toggleAttribute('data-film', known && !all);
  }, [known, all]);

  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); const m = document.getElementById('main'); m.tabIndex = -1; m.focus({ preventScroll: true }); }}>Skip to content</a>
      {known ? <><Nav key={all ? 'all' : 'film'} onSearch={openSearch} page={all ? 'projects' : ''} />{all ? <main id="main"><ProjectsPage /></main> : <FilmPage />}</> : <NotFound onSearch={openSearch} />}
      <Palette open={search} onClose={() => setSearch(false)} />
    </>
  );
}

export default function App() {
  return <MailProvider><Site /></MailProvider>;
}
