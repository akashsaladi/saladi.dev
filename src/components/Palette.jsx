import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Search, CornerDownLeft, Home, FolderGit2, FlaskConical, Award, CalendarClock, FileText, Mail, Copy, SunMoon, AtSign, Clock, ArrowUpRight, Hash } from 'lucide-react';
import { profile, socials, projects, research, certifications, posts } from '../data/profile.js';
import { useTheme } from '../lib/theme.js';
import { useMail } from './MailMenu.jsx';

// Ctrl+K (or Cmd+K) search, ported from the first site's palette.js: sections, contact,
// socials and a theme switch, plus every project, research entry, certificate and milestone.
// The last three commands used show first under Recent (kept in this browser only).
const RECENT_KEY = 'saladi-palette-recent';
const recents = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; } };
const remember = (id) => {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...recents().filter((x) => x !== id)].slice(0, 3))); } catch { /* storage blocked */ }
};

// Every word typed has to appear somewhere in the label, hint or keywords. Label hits rank higher.
function score(c, q) {
  if (!q) return 1;
  const label = c.label.toLowerCase(), rest = `${c.hint || ''} ${c.keys || ''} ${c.group}`.toLowerCase();
  let s = 0;
  for (const w of q.toLowerCase().split(/\s+/).filter(Boolean)) {
    if (label.startsWith(w)) s += 4;
    else if (label.includes(w)) s += 3;
    else if (rest.includes(w)) s += 1;
    else return 0;
  }
  return s;
}

export default function Palette({ open, onClose }) {
  const nav = useNavigate();
  const { toggle, isLight } = useTheme();
  const mail = useMail();
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const list = useRef(null);
  const lastFocus = useRef(null);

  const commands = useMemo(() => {
    // Everything lives on one page; a jump goes to /portfolio#id and the app scrolls there.
    const go = (id) => () => nav({ pathname: '/portfolio', hash: id });
    const tab = (href) => () => window.open(href, '_blank', 'noopener');
    return [
      { id: 'p-top', group: 'Sections', label: 'Home', hint: 'Top of the page', icon: Home, run: go('top'), keys: 'start hero' },
      { id: 'p-projects', group: 'Sections', label: 'Projects', hint: 'Everything I’ve built', icon: FolderGit2, run: () => nav('/projects'), keys: 'work code index' },
      { id: 'p-research', group: 'Sections', label: 'Research', hint: 'Pests, plates, quantum', icon: FlaskConical, run: go('research'), keys: 'papers internship patent' },
      { id: 'p-events', group: 'Sections', label: 'Events', hint: 'Fall Fest and NGIS', icon: CalendarClock, run: go('events'), keys: 'qiskit fall fest ngis workshop leadership organiser' },
      { id: 'p-milestones', group: 'Sections', label: 'Milestones', hint: '2023 to now', icon: CalendarClock, run: go('milestones'), keys: 'timeline posts history' },
      { id: 'p-certs', group: 'Sections', label: 'Certificates', hint: 'With links to verify', icon: Award, run: go('certificates'), keys: 'certifications badges' },
      { id: 'p-skills', group: 'Sections', label: 'Tools and education', hint: 'What I use', icon: Hash, run: go('skills'), keys: 'languages tools education' },
      { id: 'p-resume', group: 'Sections', label: 'Resume', hint: 'PDF, new tab', icon: FileText, run: tab('/resume'), keys: 'cv', ext: true },
      { id: 'c-email', group: 'Contact', label: 'Email me', hint: profile.email, icon: Mail, run: () => mail.open(null), keys: 'mail gmail contact hire' },
      { id: 'c-copy', group: 'Contact', label: 'Copy email address', hint: profile.email, icon: Copy, keys: 'clipboard',
        run: () => navigator.clipboard?.writeText(profile.email) },
      { id: 'a-theme', group: 'Actions', label: isLight ? 'Switch to dark mode' : 'Switch to light mode', hint: 'Theme', icon: SunMoon, run: () => toggle(), keys: 'theme dark light mode' },
      ...socials.map((s) => ({ id: `s-${s.label}`, group: 'Social', label: s.label, hint: s.handle, icon: AtSign, run: tab(s.href), keys: s.label === 'X' ? 'twitter' : '', ext: true })),
      ...projects.map((p) => ({ id: `pr-${p.name}`, group: 'Projects', label: p.name, hint: p.tagline, icon: Hash, run: p.above ? go(p.above.slice(1)) : () => nav(`/projects#work-${slug(p.name)}`), keys: p.stack.join(' '), deep: true })),
      ...research.map((r) => ({ id: `r-${r.title}`, group: 'Research', label: r.title, hint: r.role, icon: Hash, run: go(`research-${slug(r.title)}`), keys: r.tags.join(' '), deep: true })),
      ...certifications.map((c) => ({ id: `ce-${c.title}`, group: 'Certificates', label: c.title, hint: c.issuer, icon: Award, run: go(`cert-${slug(c.title)}`), keys: c.year, deep: true })),
      ...posts.map((p) => ({ id: `po-${p.kind}-${p.date}`, group: 'Milestones', label: p.text.length > 64 ? `${p.text.slice(0, 62)}…` : p.text, hint: `${p.kind} · ${p.date}`, icon: Hash, run: go(`milestone-${slug(p.kind + ' ' + p.date)}`), keys: p.text, deep: true })),
    ];
  }, [nav, isLight, toggle, mail]);

  const items = useMemo(() => {
    const recent = recents();
    if (q.trim()) {
      return commands.filter((c) => !c.hide).map((c, i) => ({ c, i, s: score(c, q) })).filter((x) => x.s)
        .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 12).map((x) => ({ ...x.c, heading: null }));
    }
    // Nothing typed: recent first, then the short list (search reaches the deep items).
    const rec = recent.map((id) => commands.find((c) => c.id === id && !c.hide)).filter(Boolean);
    const rest = commands.filter((c) => !c.deep && !c.hide && !rec.includes(c));
    const out = rec.map((c) => ({ ...c, recent: true }));
    return [...out, ...rest];
  }, [commands, q]);

  useEffect(() => { setActive(0); }, [q, open]);
  // Start empty each time it opens.
  useEffect(() => { if (!open) setQ(''); }, [open]);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    input.current?.focus();
    return () => lastFocus.current?.focus?.({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (c) => {
    if (!c) return;
    remember(c.id);
    onClose();
    // Let the palette close (and focus go back) before the command runs.
    setTimeout(() => c.run(), 0);
  };

  const onKey = (e) => {
    const n = items.length;
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % Math.max(n, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + n) % Math.max(n, 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(items[active]); }
    else if (e.key === 'Tab') { e.preventDefault(); setActive((a) => (a + (e.shiftKey ? -1 : 1) + n) % Math.max(n, 1)); }
  };

  // Group headings, but only when nothing is typed.
  let lastGroup = null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="palette" className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-3 pt-[12vh]"
          initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.16 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
          onWheelCapture={(e) => e.stopPropagation()}>
          <motion.div role="dialog" aria-modal="true" aria-label="Search the site"
            initial={reduce ? false : { opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
            className="w-full max-w-[560px] overflow-hidden border border-line bg-bg text-ink shadow-[0_30px_80px_-24px_rgba(0,0,0,.7)]">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
              <input ref={input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
                placeholder="Search projects, research, certificates…" aria-label="Search"
                role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={items[active] ? `pal-${active}` : undefined}
                className="h-14 w-full bg-transparent text-[16px] outline-none placeholder:text-muted" />
              <kbd className="border border-line px-1.5 pb-0 pt-0.5 text-[13px] text-muted">Esc</kbd>
            </div>
            <ul ref={list} id="palette-list" role="listbox" aria-label="Results" className="max-h-[min(420px,60vh)] overflow-y-auto overscroll-contain p-2">
              {items.length === 0 && <li className="px-3 py-8 text-center text-[14px] text-muted">Nothing matches “{q}”.</li>}
              {items.map((c, i) => {
                const heading = !q.trim() && (c.recent ? 'Recent' : c.group);
                const show = heading && heading !== lastGroup;
                if (heading) lastGroup = heading;
                const Icon = c.recent ? Clock : c.icon;
                return (
                  <li key={c.id + (c.recent ? '-r' : '')} role="presentation">
                    {show && <p className="px-3 pb-1 pt-3 text-[14px] text-muted first:pt-1">{heading}</p>}
                    <div id={`pal-${i}`} data-i={i} role="option" aria-selected={i === active}
                      onMouseMove={() => setActive(i)} onClick={() => run(c)}
                      className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 ${i === active ? 'bg-raised' : ''}`}>
                      <Icon className={`h-[18px] w-[18px] shrink-0 ${i === active ? 'text-hot' : 'text-muted'}`} aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-[17px]">{c.label}</span>
                      {/* While searching, say what kind of thing each result is: names can repeat. */}
                      {q.trim()
                        ? <span className="shrink-0 text-[14px] text-muted">{c.group}</span>
                        : <span className="hidden max-w-[40%] truncate text-[14px] text-muted sm:block">{c.hint}</span>}
                      {i === active && (c.ext
                        ? <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                        : <CornerDownLeft className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />)}
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="flex justify-between border-t border-line px-4 py-2 text-[14px] text-muted" aria-live="polite">
              <span>{items.length} result{items.length === 1 ? '' : 's'}</span>
              <span>↑↓ move · Enter open</span>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Opens on Ctrl+K / Cmd+K anywhere, and on "/" when you're not typing in a field.
export function usePaletteHotkey(setOpen) {
  useEffect(() => {
    const key = (e) => {
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey) { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') && !document.activeElement?.isContentEditable) {
        e.preventDefault(); setOpen(true);
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [setOpen]);
}
