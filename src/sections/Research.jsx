import PestFinder from '../components/PestFinder.jsx';
import PlateReader from '../components/PlateReader.jsx';
import Photo from '../components/Photo.jsx';
import { pest, plates, quantum } from '../data/profile.js';

// Three scores as dots on one scale. Bars would have to start at zero, and there the gap that
// matters disappears.
function Scores() {
  const lo = 0.88, hi = 0.98, x = (v) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <figure className="scores">
      <ul>
        {quantum.scores.map((s) => (
          <li key={s.label} className={s.best ? 'is-best' : undefined}>
            <span>{s.label}</span><b>{s.value.toFixed(3)}</b>
            <span className="scores-line" aria-hidden="true"><i style={{ left: x(s.value) }} /></span>
          </li>
        ))}
      </ul>
      <p className="scores-ticks" aria-hidden="true">{[0.88, 0.9, 0.92, 0.94, 0.96, 0.98].map((v) => <span key={v} style={{ left: x(v) }}>{v.toFixed(2)}</span>)}</p>
      <figcaption>ROC-AUC on NSL-KDD. Higher is better and 1 is perfect.</figcaption>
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
            <p><b>{pest.patent.title}</b><br />Patent application no. {pest.patent.number}, published {pest.patent.published}.</p>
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
