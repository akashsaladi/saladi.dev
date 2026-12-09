import { useCallback, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Shell from './components/Shell.jsx';
import RailContent from './components/RailContent.jsx';
import Palette, { usePaletteHotkey } from './components/Palette.jsx';
import { MailProvider, useMail } from './components/MailMenu.jsx';
import ProfileLayout from './pages/ProfileLayout.jsx';
import Posts from './pages/Posts.jsx';
import Projects from './pages/Projects.jsx';
import Research from './pages/Research.jsx';
import Certifications from './pages/Certifications.jsx';
import NotFound from './pages/NotFound.jsx';

function Site() {
  const [search, setSearch] = useState(false);
  const mail = useMail();
  usePaletteHotkey(setSearch);
  const openSearch = useCallback(() => setSearch(true), []);

  return (
    <>
      <a href="#main" className="sr-only z-[70] rounded-full bg-hot px-4 py-2 font-bold text-on-hot focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Shell onSearch={openSearch} onContact={(el) => mail.open(el)}
        aside={<div className="sticky top-0 max-h-dvh overflow-y-auto py-3 [scrollbar-width:none]"><RailContent onSearch={openSearch} /></div>}>
        <Routes>
          <Route element={<ProfileLayout />}>
            <Route index element={<Posts />} />
            <Route path="projects" element={<Projects />} />
            <Route path="research" element={<Research />} />
            <Route path="certifications" element={<Certifications />} />
          </Route>
          <Route path="*" element={<NotFound onSearch={openSearch} />} />
        </Routes>
      </Shell>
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
