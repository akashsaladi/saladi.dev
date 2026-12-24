import FormDemo from '../components/FormDemo.jsx';
import { jobDesk } from '../data/profile.js';

export default function JobDesk() {
  return (
    <section aria-labelledby="job-h" className="page work">
      <span id="highlights" className="anchor" />
      <div id="work-job-desk" className="work-text">
        <h2 id="job-h" className="title">{jobDesk.name}</h2>
        <p className="lead">{jobDesk.role}</p>
        <p>{jobDesk.text}</p>
        <p className="small">{jobDesk.stack.join(', ')}. Built on <a className="link" href={jobDesk.engine} target="_blank" rel="noopener noreferrer">career-ops</a>, an open source engine. The code is private for now.</p>
      </div>
      <FormDemo />
    </section>
  );
}
