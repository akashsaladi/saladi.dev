import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { experience, education } from '../data/profile.js';

const Row = ({ r }) => (
  <li>
    <p className="exp-when">{r.when}</p>
    <h3>{r.title}</h3>
    <p className="lead">{r.where}</p>
    {r.text && <p>{r.text}</p>}
    {r.to && <Link className="link" to={r.to}>See how it works</Link>}
  </li>
);

// Roles and studies. What was built in them is told on the projects page.
export default function Experience() {
  return (
    <>
      <section id="experience" aria-labelledby="exp-h" className="page exp">
        <span id="milestones" className="anchor" />
        <h2 id="exp-h" className="title">Experience</h2>
        <ol>{experience.map((r) => <Row key={r.title} r={r} />)}</ol>
      </section>
      <section id="education" aria-labelledby="edu-h" className="page exp exp-edu">
        <h2 id="edu-h" className="title">Education</h2>
        <ol>{education.map((r) => <Row key={r.title} r={r} />)}</ol>
      </section>
      <Link to="/projects" className="door"><span className="page"><b>See everything I’ve built</b><ArrowRight aria-hidden="true" /></span></Link>
    </>
  );
}
