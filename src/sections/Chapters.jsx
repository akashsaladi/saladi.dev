import { useState } from 'react';
import { Link } from 'react-router-dom';
import GlassButton from '../components/GlassButton.jsx';
import Rise from '../components/Rise.jsx';
import { useMail } from '../components/MailMenu.jsx';
import { events, jobDesk, pest, plates, quantum } from '../data/profile.js';

const Out = ({ href, children }) => <a className="link" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

// Each chapter is a tall empty stretch of page. Its words stay put on the screen while they are on.
function Chapter({ id, side, label, ids = [], children, go }) {
  // Tabbing into words that are not on screen brings their chapter up.
  const focus = (e) => { const w = e.target.closest('[data-from]'); if (w && !w.hasAttribute('data-on') && !document.documentElement.hasAttribute('data-still')) go(e.currentTarget, w); };
  return (
    <section data-chapter={id} data-side={side} aria-label={label} className="chapter" onFocusCapture={focus}>
      {ids.map(([x, at]) => <span key={x} id={x} className="anchor" style={{ top: `${at}%` }} />)}
      <img src={`/images/film/${id}.jpg`} alt="" className="still" loading="lazy" decoding="async" />
      {children}
    </section>
  );
}

const Words = ({ from = 0.15, to = 0.83, children }) => <div className="words" data-from={from} data-to={to}><div className="words-in">{children}</div></div>;

export function Hello({ go }) {
  const mail = useMail();
  return (
    <Chapter id="clouds" side="center" label="Hello" go={go} ids={[['top', 0]]}>
      <div className="words hello" data-from={0} data-to={0.62}>
        <h1 aria-label="Akash Saladi"><span aria-hidden="true">Akash</span><span aria-hidden="true">Saladi</span></h1>
        <div className="hello-text">
          <p>Akash means sky. I build websites and apps, teach small machines to see, and run student events. I study computer science at SRM University AP.</p>
          <p className="row"><Link className="solid" to="/portfolio#work-pest-detector">See the work</Link><button type="button" className="link" onClick={(e) => mail.open(e.currentTarget)}>Email me</button><a className="link" href="/resume" target="_blank" rel="noopener">Resume</a></p>
        </div>
      </div>
    </Chapter>
  );
}

export function Field({ go, act, said, still }) {
  const [asked, ask] = useState(false);
  return (
    <Chapter id="field" side="left" label={pest.headline} go={go} ids={[['research', 30], ['research-pest-detection-using-tinyml', 30], ['work-pest-detector', 30]]}>
      <Words>
        <Rise>{pest.headline}</Rise>
        <p>{pest.text}</p>
        <p className="fine">{pest.role}. The patent application, {pest.patent.title}, was published on {pest.patent.published} as no. {pest.patent.number}.</p>
        {!still && <p className="row"><GlassButton onClick={() => { ask(true); act('field', 'scan'); }}>Find the pest</GlassButton><span aria-live="polite">{said.found ? `${said.found.label}, found.` : asked ? 'Looking at the leaf.' : ''}</span></p>}
      </Words>
    </Chapter>
  );
}

export function Road({ go, act, said, still }) {
  return (
    <Chapter id="road" side="right" label={plates.name} go={go} ids={[['research-automatic-number-plate-recognition', 30], ['work-number-plate-reader', 30]]}>
      <Words>
        <Rise>{plates.name}</Rise>
        <p>{plates.text}</p>
        <p className="fine">{plates.role}. The plates here are made up. <Out href={plates.href}>Code on GitHub</Out></p>
        {!still && <p className="row"><GlassButton onClick={() => act('road', 'read')}>Read a plate</GlassButton><span aria-live="polite">{said.plate ? <>It says <b>{said.plate.text}</b></> : ''}</span></p>}
      </Words>
    </Chapter>
  );
}

export function Desk({ go, act, said, still }) {
  const ready = said.ready && !said.waiting;
  return (
    <Chapter id="desk" side="left" label={jobDesk.name} go={go} ids={[['highlights', 30], ['work-job-desk', 30]]}>
      <Words>
        <Rise>{jobDesk.name}</Rise>
        <p className="strong">{jobDesk.role}</p>
        <p>{jobDesk.text}</p>
        <p className="fine">Made with {jobDesk.stack.join(', ')}, on top of <Out href={jobDesk.engine}>career-ops</Out>, an open source engine. <Out href="https://github.com/akashsaladi/JobDesk">Code and downloads</Out></p>
        {!still && <p className="row"><GlassButton disabled={!ready} onClick={() => act('desk', 'submit')}>{ready ? 'Press Submit' : 'Filling in the form'}</GlassButton><span aria-live="polite">{said.sent && ready ? 'Sent by you. Only an example, nothing left this page.' : ''}</span></p>}
      </Words>
    </Chapter>
  );
}

export function Quantum({ go, act, said, still }) {
  const [fest] = events, c = said.counts;
  return (
    <Chapter id="quantum" side="right" label="Quantum" go={go} ids={[['events', 24], ['qiskit-fall-fest', 24], ['fall-fest', 24], ['research-quantum-anomaly-detection', 64], ['work-quantum-anomaly-detection', 64]]}>
      <Words to={0.46}>
        <Rise>{fest.headline}</Rise>
        <p>{fest.text} {fest.role}, and IBM gave me its 2026 Fall Fest Mentor badge.</p>
        <p className="fine">{fest.when}</p>
        <p className="row">{fest.links.map((l) => <Out key={l.href} href={l.href}>{l.label}</Out>)}</p>
      </Words>
      <Words from={0.5}>
        <Rise>{quantum.name}</Rise>
        <p>{quantum.text}</p>
        <dl className="scores">{quantum.scores.map((s) => <div key={s.label} data-best={s.best || undefined}><dt>{s.label}</dt><dd>{s.value.toFixed(3)}</dd></div>)}</dl>
        <p className="fine">ROC-AUC on NSL-KDD, where 1 is perfect. {quantum.role}.</p>
        {!still && <p className="row"><GlassButton onClick={() => act('quantum', 'run')}>Run a circuit</GlassButton><span aria-live="polite">{c ? (c.shots === 1000 ? `00 came up ${c.zeros} times and 11 came up ${c.ones}. The two qubits always agree.` : 'Counting.') : 'Two linked qubits, measured 1000 times.'}</span></p>}
      </Words>
    </Chapter>
  );
}
