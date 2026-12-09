import { NavLink, Link } from 'react-router-dom';
import { Home, FolderGit2, FlaskConical, Award, FileText, Mail, Search } from 'lucide-react';
import GlassOrbToggle from './rewamp/GlassOrbToggle.jsx';
import { useTheme } from '../lib/theme.js';
import { profile } from '../data/profile.js';
import Avatar from './Avatar.jsx';

export const NAV = [
  { to: '/', label: 'Posts', icon: Home, end: true },
  { to: '/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/research', label: 'Research', icon: FlaskConical },
  { to: '/certifications', label: 'Certifications', icon: Award },
];

function Mark({ className = '' }) {
  return (
    <Link to="/" className={`font-display text-[22px] font-extrabold tracking-tight ${className}`} aria-label="saladi.dev home">
      saladi<span className="text-hot">.</span>dev
    </Link>
  );
}

// Left column on tablets and desktops, X style: big rounded nav items, a call to action, the account card.
function SideNav({ onSearch, onContact }) {
  const { isLight, toggle } = useTheme();
  return (
    <header className="sticky top-0 hidden h-dvh flex-col justify-between py-4 pr-3 md:flex">
      <div className="flex flex-col items-center gap-1 xl:items-stretch">
        <Mark className="mb-4 hidden px-3 xl:block" />
        <Link to="/" className="mb-4 grid h-12 w-12 place-items-center rounded-full font-display text-xl font-extrabold xl:hidden" aria-label="Home">
          s<span className="text-hot">.</span>
        </Link>
        <nav aria-label="Main" className="flex flex-col items-center gap-1 xl:items-stretch">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `group flex items-center gap-4 rounded-full p-3 text-[19px] transition-colors hover:bg-raised xl:pr-6 ${isActive ? 'font-bold' : ''}`}>
              {({ isActive }) => (<>
                <Icon className="h-[26px] w-[26px]" strokeWidth={isActive ? 2.6 : 1.8} />
                <span className="hidden xl:inline">{label}</span>
              </>)}
            </NavLink>
          ))}
          <a href="/resume" target="_blank" rel="noopener" className="flex items-center gap-4 rounded-full p-3 text-[19px] hover:bg-raised xl:pr-6">
            <FileText className="h-[26px] w-[26px]" strokeWidth={1.8} /><span className="hidden xl:inline">Resume</span>
          </a>
          <button type="button" onClick={onSearch} className="flex cursor-pointer items-center gap-4 rounded-full p-3 text-[19px] hover:bg-raised xl:pr-6">
            <Search className="h-[26px] w-[26px]" strokeWidth={1.8} />
            <span className="hidden xl:inline">Search</span>
            <kbd className="ml-auto hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[11px] text-muted xl:inline">Ctrl K</kbd>
          </button>
        </nav>
        <button type="button" onClick={(e) => onContact(e.currentTarget)}
          className="mt-4 grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-hot font-bold text-on-hot shadow-[0_8px_24px_-10px_var(--hot)] transition-transform hover:scale-[1.02] xl:w-full xl:py-3.5 xl:text-[17px]">
          <Mail className="h-5 w-5 xl:hidden" /><span className="hidden xl:inline">Hire me</span>
        </button>
      </div>

      <div className="flex flex-col items-center gap-4 xl:items-stretch">
        <div className="flex justify-center xl:hidden"><GlassOrbToggle isLight={isLight} onToggle={toggle} scale={0.27} /></div>
        <div className="hidden xl:flex xl:px-3"><GlassOrbToggle isLight={isLight} onToggle={toggle} /></div>
        <div className="flex items-center gap-3 rounded-full p-2 xl:pr-4">
          <Avatar size={40} />
          <div className="hidden min-w-0 leading-tight xl:block">
            <p className="truncate text-[15px] font-bold">{profile.name}</p>
            <p className="truncate text-[15px] text-muted">@{profile.handle}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

// Phones: a slim top bar and a bottom tab bar, like the X app.
function MobileBars({ onSearch }) {
  const { isLight, toggle } = useTheme();
  return (
    <>
      <div className="sticky top-0 z-30 flex h-[53px] items-center justify-between border-b border-line bg-bg/80 px-4 backdrop-blur-xl md:hidden">
        <Mark className="text-[19px]" />
        <div className="flex items-center gap-3">
          <button type="button" onClick={onSearch} aria-label="Search the site" className="grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-raised">
            <Search className="h-5 w-5" />
          </button>
          <GlassOrbToggle isLight={isLight} onToggle={toggle} scale={0.32} />
        </div>
      </div>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-line bg-bg/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} aria-label={label}
            className={({ isActive }) => `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] ${isActive ? 'text-ink' : 'text-muted'}`}>
            {({ isActive }) => (<><Icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 1.8} /><span>{label}</span></>)}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default function Shell({ children, aside, onSearch, onContact }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1265px] justify-center">
      <div className="w-[88px] shrink-0 max-md:hidden xl:w-[275px]">
        <SideNav onSearch={onSearch} onContact={onContact} />
      </div>
      <div className="min-w-0 max-w-[600px] flex-1 border-line pb-20 md:border-x md:pb-0">
        <MobileBars onSearch={onSearch} />
        {children}
      </div>
      <div className="hidden w-[350px] shrink-0 pl-8 lg:block">{aside}</div>
    </div>
  );
}
