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
        <p className="small">{jobDesk.stack.join(', ')}. Built on <a className="link" href={jobDesk.engine} target="_blank" rel="noopener noreferrer">career-ops</a>, an open source engine. It runs on Windows, Mac and Linux, with an Android companion. <a className="link" href="https://github.com/akashsaladi/JobDesk" target="_blank" rel="noopener noreferrer">Code and downloads</a>.</p>
      </div>
      <FormDemo />
    </section>
  );
}
