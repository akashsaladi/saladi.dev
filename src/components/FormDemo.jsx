import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSeen } from '../lib/useSeen.js';

// What using Job Desk is like, in one form: it writes the answers, then stops at the two things
// only you should do. A sketch of the behaviour, not the app's own screen. Nothing is sent.
const FIELDS = [
  { id: 'name', label: 'Full name', text: 'Akash Saladi' },
  { id: 'role', label: 'Role', text: 'Software intern' },
  { id: 'why', label: 'Why this role?', long: true,
    text: 'I like tools that people use every day. I helped build the invoice maker my father’s shop uses.' },
];
const TOTAL = FIELDS.reduce((n, f) => n + f.text.length, 0);

export default function FormDemo() {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [stage, setStage] = useState('empty'); // empty | filling | yours | sent
  const [ticked, setTicked] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearInterval(timer.current), []);

  const fill = () => {
    clearInterval(timer.current); setTicked(false);
    if (reduce) { setTyped(TOTAL); setStage('yours'); return; }
    setStage('filling'); setTyped(0);
    let n = 0;
    timer.current = setInterval(() => {
      n = Math.min(TOTAL, n + 3); setTyped(n);
      if (n === TOTAL) { clearInterval(timer.current); setStage('yours'); }
    }, 24);
  };
  const box = useSeen(fill);

  const note = {
    empty: 'An example application, waiting.',
    filling: 'Job Desk is writing.',
    yours: ticked ? 'Submit is yours to press.' : 'Job Desk stops here. The tick box and Submit are yours.',
    sent: 'Sent by you, never by the app. (Only an example, nothing left this page.)',
  }[stage];
  let before = 0;

  return (
    <div ref={box} className="form" role="group" aria-label="Example job application">
      {FIELDS.map((f) => {
        const text = f.text.slice(0, Math.max(0, typed - before));
        const writing = stage === 'filling' && typed >= before && typed < before + f.text.length;
        before += f.text.length;
        const Box = f.long ? 'textarea' : 'input';
        return (
          <label key={f.id} className={writing ? 'is-writing' : undefined}>
            <span>{f.label}</span>
            <Box readOnly value={text} rows={f.long ? 4 : undefined} />
          </label>
        );
      })}
      <div className={`form-yours ${stage === 'yours' ? 'is-open' : ''}`}>
        <label><input type="checkbox" checked={ticked} disabled={stage !== 'yours'} onChange={(e) => setTicked(e.target.checked)} /><span>Everything above is true</span></label>
        <button type="button" disabled={stage !== 'yours' || !ticked} onClick={() => setStage('sent')}>Submit</button>
      </div>
      <div className="form-foot">
        <p aria-live="polite">{note}</p>
        <button type="button" className="link" onClick={fill} disabled={stage === 'filling'}>Fill it again</button>
      </div>
    </div>
  );
}
