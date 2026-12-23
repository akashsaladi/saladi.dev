import PestFinder from '../components/PestFinder.jsx';
import PlateReader from '../components/PlateReader.jsx';
import Photo from '../components/Photo.jsx';
import { pest, plates, quantum } from '../data/profile.js';

// Three scores on one line, so the honest part is visible: the classical model still wins.
function Scores() {
  const lo = 0.88, hi = 0.97, x = (v) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <figure className="scores">
      <ul>
        {quantum.scores.map((s) => (
          <li key={s.label} style={{ '--x': x(s.value) }} className={s.best ? 'is-best' : undefined}>
            <span className="scores-label">{s.label}</span><span className="scores-bar" aria-hidden="true" /><b>{s.value.toFixed(3)}</b>
          </li>
        ))}
      </ul>
      <figcaption>ROC-AUC on NSL-KDD, where 1 is perfect. The bars start at 0.88.</figcaption>
    </figure>
  );
}

export default function Research() {
  return (
    <section id="research" aria-labelledby="research-h" className="research">
      <article id="research-pest-detection-using-tinyml" className="pest">
        <span id="work-pest-detector" className="anchor" />
        <PestFinder />
        <div className="page pest-text">
          <h2 id="research-h" className="title">{pest.headline}</h2>
          <div>
            <p className="lead">{pest.role}</p>
            <p>{pest.text}</p>
            <p>{pest.patent}</p>
          </div>
        </div>
        <Photo file="tinyml-prototype.jpg" note="The Arduino pest detection prototype" className="page" />
      </article>

      <article id="research-automatic-number-plate-recognition" className="page plates">
        <span id="work-number-plate-reader" className="anchor" />
        <PlateReader />
        <div>
          <h3 className="heading">{plates.name}</h3>
          <p className="lead">{plates.role}</p>
          <p>{plates.text}</p>
          <p className="links"><a className="link" href={plates.href} target="_blank" rel="noopener noreferrer">Code on GitHub</a></p>
        </div>
      </article>

      <article id="research-quantum-anomaly-detection" className="page quantum">
        <span id="work-quantum-anomaly-detection" className="anchor" />
        <div>
          <h3 className="heading">{quantum.name}</h3>
          <p className="lead">{quantum.role}</p>
          <p>{quantum.text}</p>
        </div>
        <Scores />
      </article>
    </section>
  );
}
