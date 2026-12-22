import { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Lock } from 'lucide-react';
import Glass, { TravellingLens } from '../components/Glass.jsx';
import ImageSlot from '../components/ImageSlot.jsx';
import DetectBox from '../components/DetectBox.jsx';
import { slug } from '../components/Palette.jsx';
import { Section, Heading } from './common.jsx';
import { projects, kinds } from '../data/profile.js';

const count = (id) => (id === 'all' ? projects.length : projects.filter((p) => p.kinds.includes(id)).length);

// Glass tabs. Arrow keys move between them, the way a radio group works.
function Filters({ kind, onPick }) {
  const row = useRef(null);
  const key = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (kinds.findIndex((k) => k.id === kind) + step + kinds.length) % kinds.length;
    onPick(kinds[i].id);
    row.current.querySelectorAll('[role=radio]')[i].focus();
  };
  return (
    <div className="-mx-5 mb-8 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <div className="relative w-max rounded-full p-1.5">
        <Glass bezel={16} depth={18} className="glass-flat" />
        <div ref={row} role="radiogroup" aria-label="Show projects about" onKeyDown={key} className="relative flex gap-1">
          {kinds.map((k) => {
            const on = k.id === kind;
            return (
              <button key={k.id} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-lens={on ? 'on' : undefined}
                onClick={() => onPick(k.id)}
                className={`h-11 cursor-pointer whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition-colors ${on ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                {k.label} <span className="ml-1 font-mono text-[11px]">{count(k.id)}</span>
              </button>
            );
          })}
          <TravellingLens active={kind} />
        </div>
      </div>
    </div>
  );
}

const Out = ({ p }) => {
  if (p.href) return <ArrowUpRight className="h-6 w-6 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-label={`${p.name} on GitHub`} />;
  return p.featured ? <Lock className="mt-1 h-4 w-4 shrink-0 text-muted" aria-label="The code is private" /> : null;
};

// A link when the code is public, a plain block when it isn't.
function Shell({ href, className, children }) {
  return href
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={`group ${className}`}>{children}</a>
    : <div className={`group ${className}`}>{children}</div>;
}

function Card({ p }) {
  const [on, setOn] = useState(false);
  const Frame = on ? DetectBox : 'div';
  return (
    <div onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(true)} onPointerLeave={() => setOn(false)} className="h-full">
      <Shell href={p.href} className="flex h-full flex-col">
        <span className="relative block">
          <ImageSlot file={p.image.file} note={p.image.note} alt={`${p.name} screenshot`} ratio="16 / 10" rounded="rounded-none" className="bg-surface" />
          {on && <span className="absolute inset-0"><Frame label={slug(p.name)} score={0.96} className="h-full" /></span>}
        </span>
        <span className="mt-4 flex items-start justify-between gap-4">
          <span>
            <span className={`block font-display text-[clamp(28px,3vw,42px)] font-extrabold leading-none tracking-[-0.03em] transition-colors ${p.href ? 'group-hover:text-hot' : ''}`}>{p.name}</span>
            <span className="mt-1 block font-serif text-[20px] italic text-muted">{p.tagline}</span>
          </span>
          <Out p={p} />
        </span>
        <span className="mt-3 block max-w-[58ch] text-[15px] leading-relaxed text-muted">{p.text}</span>
        <span className="mt-3 block font-mono text-[12px] text-muted">{p.stack.join(' · ')}</span>
      </Shell>
    </div>
  );
}

function Row({ p }) {
  return (
    <Shell href={p.href} className="grid gap-x-6 gap-y-3 py-6 sm:grid-cols-12 sm:items-start">
      <span className="sm:col-span-5">
        <span className={`block font-display text-[clamp(23px,2.2vw,30px)] font-extrabold leading-none tracking-[-0.025em] transition-colors ${p.href ? 'group-hover:text-hot' : ''}`}>{p.name}</span>
        <span className="mt-1 block font-serif text-[19px] italic text-muted">{p.tagline}</span>
      </span>
      <span className="sm:col-span-6">
        <span className="block text-[15px] leading-relaxed text-muted">{p.text}</span>
        <span className="mt-2 block font-mono text-[12px] text-muted">{p.stack.join(' · ')}{p.team && <span className="text-ink"> · {p.team}</span>}</span>
        {p.image && (
          <span className="mt-4 block rounded-xl bg-white p-3">
            <img src={`/images/${p.image.file}`} alt={p.image.note} loading="lazy" decoding="async" className="w-full" />
          </span>
        )}
      </span>
      <span className="hidden justify-end sm:col-span-1 sm:flex"><Out p={p} /></span>
    </Shell>
  );
}

// The rest of the projects (Job Desk has its own panel above). Two get a card with a picture, the
// others are rows, and the tabs narrow both down.
export default function Work() {
  const [kind, setKind] = useState('all');
  const reduce = useReducedMotion();
  const shown = projects.filter((p) => kind === 'all' || p.kinds.includes(kind));
  const move = reduce ? {} : {
    layout: 'position', initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 },
    transition: { duration: 0.3, ease: [0.2, 0.7, 0.2, 1] },
  };
  const cards = shown.filter((p) => p.featured), rows = shown.filter((p) => !p.featured);

  return (
    <Section id="work">
      <Heading id="work" index="02" soft="Filter by kind.">More things I built.</Heading>
      <Filters kind={kind} onPick={setKind} />
      <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>

      <ul className="grid gap-x-6 gap-y-14 md:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {cards.map((p) => (
            <motion.li key={p.name} id={`work-${slug(p.name)}`} {...move} className="scroll-mt-24"><Card p={p} /></motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <ul className={`border-b border-line ${cards.length ? 'mt-16' : ''}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.map((p) => (
            <motion.li key={p.name} id={`work-${slug(p.name)}`} {...move} className="scroll-mt-24 border-t border-line"><Row p={p} /></motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </Section>
  );
}
