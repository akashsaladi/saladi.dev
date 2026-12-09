import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ProfileHeader from '../components/ProfileHeader.jsx';
import MagneticTabs from '../components/rewamp/MagneticTabs.jsx';
import RailContent from '../components/RailContent.jsx';
import { NAV } from '../components/Shell.jsx';
import { profile } from '../data/profile.js';

const TITLES = { '/': '', '/projects': 'Projects', '/research': 'Research', '/certifications': 'Certifications' };

// Profile on top, tabs that stick under the name bar, and the chosen tab below.
export default function ProfileLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const t = TITLES[pathname];
    document.title = t ? `${t} · ${profile.name}` : `${profile.name} · saladi.dev`;
  }, [pathname]);

  // Links like /projects#unibuddy (from search) scroll to the item and light it up briefly.
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      el.setAttribute('data-flash', '');
      setTimeout(() => el.removeAttribute('data-flash'), 1800);
    }, 60);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return (
    <>
      <ProfileHeader />
      <div className="sticky top-[53px] z-20 border-b border-line bg-bg/85 backdrop-blur-xl">
        <MagneticTabs tabs={NAV} id="profile" />
      </div>
      <main id="main">
        <Outlet />
      </main>
      {/* The right column's cards, for screens too narrow to show that column. */}
      <aside aria-label="More" className="border-t border-line p-4 lg:hidden">
        <RailContent showSearch={false} />
      </aside>
    </>
  );
}
