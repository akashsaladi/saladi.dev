import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { slug } from '../components/Palette.jsx';
import { projects, kinds } from '../data/profile.js';

const pictures = new Set(__PICTURES__);
const has = (p, id) => id === 'all' || p.kinds.includes(id);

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
    <div ref={row} role="radiogroup" aria-label="Show projects about" onKeyDown={key} className="filters">
      {kinds.map((k) => (
        <button key={k.id} type="button" role="radio" aria-checked={k.id === kind} tabIndex={k.id === kind ? 0 : -1} onClick={() => onPick(k.id)}>{k.label}</button>
      ))}
    </div>
  );
}

function Row({ p }) {
  const [open, setOpen] = useState(false);
  const Icon = p.above ? ArrowUp : ArrowUpRight, link = p.above ? { href: p.above } : p.href ? { href: p.href, target: '_blank', rel: 'noopener noreferrer' } : null;
  return (
    // Projects told above keep their search address up there.
    <li id={p.above ? undefined : `work-${slug(p.name)}`}>
      <h3>{link ? <a {...link}>{p.name}{p.above && <span className="sr-only">, further up this page</span>}<Icon aria-hidden="true" /></a> : p.name}</h3>
      <div>
        <p>{p.above ? p.tagline : p.text}</p>
        {!p.above && <p className="small">{[p.stack.join(', '), p.team].filter(Boolean).join('. ')}</p>}
        {p.image && pictures.has(p.image.file) && (
          <>
            <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? 'Hide' : 'Show'} {p.image.what}</button>
            {open && <img src={`/images/${p.image.file}`} alt={p.image.note} decoding="async" />}
          </>
        )}
      </div>
    </li>
  );
}

export default function Index() {
  const [kind, setKind] = useState('all');
  const { hash, key } = useLocation();
  // A search result or link can point at a project the filter is hiding.
  useEffect(() => {
    if (hash === '#projects' || projects.some((p) => hash === `#work-${slug(p.name)}`)) setKind('all');
  }, [hash, key]);
  const shown = projects.filter((p) => has(p, kind));
  return (
    <section id="projects" aria-labelledby="projects-h" className="page index">
      <h2 id="projects-h" className="title">Everything I’ve built</h2>
      <Filters kind={kind} onPick={setKind} />
      <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>
      <ul>{shown.map((p) => <Row key={p.name} p={p} />)}</ul>
    </section>
  );
}
