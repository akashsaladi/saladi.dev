import { slug } from '../components/Palette.jsx';
import { certifications, skills } from '../data/profile.js';

// Each certificate links to the place that proves it.
export default function Certificates() {
  return (
    <div className="plate-ground">
      <section id="certificates" aria-labelledby="cert-h" className="page certs">
        <span id="record" className="anchor" />
        <h2 id="cert-h" className="title">Certificates</h2>
        <ul>
          {certifications.map((c) => (
            <li key={c.title} id={`cert-${slug(c.title)}`}>
              <h3><a className="link" href={c.href} target="_blank" rel="noopener noreferrer">{c.title}<span className="sr-only">. {c.cta}</span></a></h3>
              <p>{c.issuer}, {c.year}{c.note && `. ${c.note}`}</p>
            </li>
          ))}
        </ul>
      </section>
      <section id="skills" aria-labelledby="skills-h" className="page tools">
        <h2 id="skills-h" className="heading">Tools I use</h2>
        <dl>{skills.map((g) => <div key={g.group}><dt>{g.group}</dt><dd>{g.items.join(', ')}</dd></div>)}</dl>
      </section>
    </div>
  );
}
