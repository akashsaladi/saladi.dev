import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import FormDemo from '../components/FormDemo.jsx';
import { jobDesk, projects } from '../data/profile.js';

const PICKS = ['Unibuddy', 'Magpie', 'CARE-QSearch', 'Invoice generator'];

// The projects section of the main page: Job Desk in full, four more, and the way to all of them.
export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-h" className="page projects">
      <span id="work" className="anchor" /><span id="highlights" className="anchor" />
      <h2 id="projects-h" className="title">Projects</h2>

      <div className="work">
        <div id="work-job-desk" className="work-text">
          <h3 className="heading">{jobDesk.name}</h3>
          <p className="lead">{jobDesk.role}</p>
          <p>{jobDesk.text}</p>
          <p className="small">{jobDesk.stack.join(', ')}. Built on <a className="link" href={jobDesk.engine} target="_blank" rel="noopener noreferrer">career-ops</a>, an open source engine. The code is private for now.</p>
        </div>
        <FormDemo />
      </div>

      <ul className="picks">
        {PICKS.map((n) => projects.find((p) => p.name === n)).map((p) => (
          <li key={p.name}>
            <h3><a href={p.href} target="_blank" rel="noopener noreferrer">{p.name}<ArrowUpRight aria-hidden="true" /></a></h3>
            <p>{p.text}</p>
            <p className="small">{[p.stack.join(', '), p.team].filter(Boolean).join('. ')}</p>
          </li>
        ))}
      </ul>
      <Link className="solid all-projects" to="/projects">See all {projects.length} projects</Link>
    </section>
  );
}
