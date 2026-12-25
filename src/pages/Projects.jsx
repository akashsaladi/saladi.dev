import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Mini, { hasMini } from '../components/Mini.jsx';
import { slug } from '../components/Palette.jsx';
import { kinds, projects } from '../data/profile.js';

const pictures = new Set(__PICTURES__);
const SCENE = { 'Job Desk': 'desk', 'Pest detector': 'field', 'Number plate reader': 'road', 'Quantum anomaly detection': 'quantum' };
const has = (p, id) => id === 'all' || p.kinds.includes(id);

function Filters({ kind, onPick }) {
  const row = useRef(null);
  const key = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return;
    e.preventDefault(); const i = (kinds.findIndex((k) => k.id === kind) + step + kinds.length) % kinds.length;
    onPick(kinds[i].id); row.current.querySelectorAll('[role=radio]')[i].focus();
  };
  return <div ref={row} role="radiogroup" aria-label="Show projects about" onKeyDown={key} className="filters">{kinds.map((k) => <button key={k.id} type="button" role="radio" aria-checked={k.id === kind} tabIndex={k.id === kind ? 0 : -1} onClick={() => onPick(k.id)}>{k.label}</button>)}</div>;
}

function Picture({ p }) {
  const id = slug(p.name), scene = SCENE[p.name];
  if (scene) return <Link to={`/portfolio${p.above}`} tabIndex={-1} aria-hidden="true"><img src={`/images/film/${scene}.jpg`} alt="" className="mini" decoding="async" /></Link>;
  return hasMini(id) ? <Mini id={id} name={p.name} /> : null;
}

function Row({ p, open, onOpen, reduce }) {
  const id = slug(p.name), [shot, setShot] = useState(false);
  return (
    <motion.li layout={reduce ? false : 'position'} initial={false} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }} id={`work-${id}`} data-open={open || undefined}>
      <h2><button type="button" aria-expanded={open} aria-controls={`about-${id}`} onClick={onOpen}><span className="name">{p.name}</span><span className="tag">{p.tagline}</span></button></h2>
      <div id={`about-${id}`} className="fold" inert={!open}>
        <div><div className="told">
          {open && <Picture p={p} />}
          <div className="told-text">
            {p.above ? <p>This one has its own chapter in the film.</p> : <p>{p.text}</p>}
            <p className="fine">{[p.stack.join(', '), p.team].filter(Boolean).join('. ')}</p>
            <p className="row">
              {p.above && <Link className="solid" to={`/portfolio${p.above}`}>Watch it work</Link>}
              {p.href && <a className="link" href={p.href} target="_blank" rel="noopener noreferrer">Code on GitHub</a>}
              {p.image && pictures.has(p.image.file) && <button type="button" className="link" aria-expanded={shot} onClick={() => setShot((s) => !s)}>{shot ? 'Hide' : 'Show'} {p.image.what}</button>}
            </p>
            {shot && <img src={`/images/${p.image.file}`} alt={p.image.note} decoding="async" className="shot" />}
          </div>
        </div></div>
      </div>
    </motion.li>
  );
}

// Every project by name. Opening one shows what it does as a small moving picture.
export default function ProjectsPage() {
  const [kind, setKind] = useState('all'), [open, setOpen] = useState('unibuddy'), reduce = useReducedMotion(), { hash, key } = useLocation();
  // A search result or link can point at a project the filter is hiding.
  useEffect(() => { const p = projects.find((x) => hash === `#work-${slug(x.name)}`); if (p) { setKind('all'); setOpen(slug(p.name)); } }, [hash, key]);
  const shown = projects.filter((p) => has(p, kind));
  return (
    <div className="all">
      <header><h1>All projects</h1><Filters kind={kind} onPick={setKind} /></header>
      <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>
      <ul><AnimatePresence initial={false} mode="popLayout">{shown.map((p) => <Row key={p.name} p={p} open={open === slug(p.name)} onOpen={() => setOpen((o) => (o === slug(p.name) ? '' : slug(p.name)))} reduce={reduce} />)}</AnimatePresence></ul>
      <p className="row all-foot"><Link className="solid" to="/portfolio">Back to the film</Link><Link className="link" to="/portfolio#contact">Write to me</Link></p>
    </div>
  );
}
