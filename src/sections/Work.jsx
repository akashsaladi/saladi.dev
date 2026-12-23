import FormDemo from '../components/FormDemo.jsx';
import { jobDesk } from '../data/profile.js';

export default function Work() {
  return (
    <section id="work" aria-labelledby="work-h" className="page work">
      <span id="highlights" className="anchor" />
      <div id="work-job-desk" className="work-text">
        <h2 id="work-h" className="title">{jobDesk.name}</h2>
        <p className="lead">{jobDesk.role}</p>
        <p>{jobDesk.text}</p>
        <p>{jobDesk.more}</p>
        <p className="small">{jobDesk.stack.join(', ')}. The code is private for now. It runs on <a className="link" href={jobDesk.engine} target="_blank" rel="noopener noreferrer">career-ops</a>, an open source engine by someone else.</p>
      </div>
      <FormDemo />
    </section>
  );
}
