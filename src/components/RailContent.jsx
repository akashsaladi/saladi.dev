import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import VelocityMarquee from './rewamp/VelocityMarquee.jsx';
import HireButton from './rewamp/HireButton.jsx';
import { useMail } from './MailMenu.jsx';
import { now, skills, socials, profile } from '../data/profile.js';

function Card({ title, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line">
      <h2 className="px-4 pb-1 pt-3 font-display text-[20px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

// What sits in X's right column: search, what's happening, and who to follow. Here that's
// current work, skills and contact. On phones it shows under the tabs instead.
export default function RailContent({ onSearch, showSearch = true }) {
  const mail = useMail();
  return (
    <div className="flex flex-col gap-4">
      {showSearch && (
        <button type="button" onClick={onSearch}
          className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-full border border-transparent bg-raised px-4 text-left text-[15px] text-muted transition-colors hover:border-hot">
          <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="flex-1">Search</span>
          <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[11px]">Ctrl K</kbd>
        </button>
      )}

      <Card title="What’s happening">
        <ul>
          {now.map((n) => (
            <li key={n.title} className="px-4 py-3 transition-colors hover:bg-surface">
              <p className="text-[13px] text-muted">{n.tag}</p>
              <p className="text-[15px] font-bold leading-snug">{n.title}</p>
              <p className="mt-0.5 text-[13px] text-muted">{n.text}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Skills">
        <div className="py-3">
          <VelocityMarquee rows={[skills.slice(0, 2).flatMap((g) => g.items), skills.slice(2).flatMap((g) => g.items)]}
            className="font-display text-[22px] font-extrabold tracking-tight" />
        </div>
        <dl className="grid gap-2 px-4 pb-4">
          {skills.map((g) => (
            <div key={g.group} className="flex gap-2 text-[13px]">
              <dt className="w-[78px] shrink-0 text-muted">{g.group}</dt>
              <dd>{g.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="Work with me">
        <p className="px-4 text-[14px] text-muted">Want to work together? Email is the fastest way to reach me.</p>
        <div className="flex justify-center px-4 py-4">
          <HireButton onClick={(el) => mail.open(el)} />
        </div>
        <ul className="border-t border-line">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-surface">
                <span className="leading-tight">
                  <span className="block text-[15px] font-bold">{s.label}</span>
                  <span className="block text-[13px] text-muted">{s.handle}</span>
                </span>
                <span className="rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-bold text-bg">Follow</span>
              </a>
            </li>
          ))}
        </ul>
      </Card>

      <nav aria-label="Footer" className="flex flex-wrap gap-x-3 gap-y-1 px-4 pb-6 text-[13px] text-muted">
        <Link to="/certifications" className="hover:underline">Certifications</Link>
        <a href="/resume" target="_blank" rel="noopener" className="hover:underline">Resume</a>
        <a href={`mailto:${profile.email}`} className="hover:underline">{profile.email}</a>
        <span>© {new Date().getFullYear()} {profile.name}</span>
      </nav>
    </div>
  );
}
