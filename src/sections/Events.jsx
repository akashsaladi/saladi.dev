import BellCircuit, { Circuit } from '../components/BellCircuit.jsx';
import Photo from '../components/Photo.jsx';
import { events, eventPhotos } from '../data/profile.js';

const Links = ({ links }) => (
  <p className="links">{links.map((l) => <a key={l.href} className="link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}</p>
);

export default function Events() {
  const [fest, ngis] = events;
  return (
    <section id="events" aria-labelledby="events-h" className="events">
      <div id="qiskit-fall-fest" className="page fest">
        <span id="fall-fest" className="anchor" />
        <h2 id="events-h" className="title fest-title">{fest.headline}</h2>
      </div>
      <Circuit />
      <div className="page fest">
        <div className="fest-text">
          <p className="lead">{fest.name}, {fest.when}</p>
          <p>{fest.text}</p>
          <p>{fest.role}. IBM gave me its 2026 Fall Fest Mentor badge.</p>
          <Links links={fest.links} />
        </div>
        <BellCircuit />
      </div>
      <Photos />
      <article id={ngis.id} className="page ngis">
        <p className="ngis-line"><b>{ngis.name}</b> brought {ngis.stats[0].value} people from {ngis.stats[1].value} institutions to one five-day workshop.</p>
        <p>{ngis.text}</p>
      </article>
    </section>
  );
}

// Takes no space at all until the first photo file exists.
function Photos() {
  return <div className="photos">{eventPhotos.map((p) => <Photo key={p.file} {...p} />)}</div>;
}
