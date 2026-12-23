import { useState } from 'react';
import Sky from '../components/Sky.jsx';
import Observer from '../components/Observer.jsx';
import { useMail } from '../components/MailMenu.jsx';
import { profile } from '../data/profile.js';

const say = (h) => (h === 0 ? 'a moment' : h === 1 ? '1 hour' : `${h} hours`);

// The name stands on the horizon in the colour of the ground, so it is the landscape.
export default function Hero({ from }) {
  const mail = useMail();
  const [hours, setHours] = useState(3);
  const [first, last] = profile.name.split(' ');

  return (
    <section id="top" aria-labelledby="top-h" className="hero">
      <div className="hero-sky sky">
        <Sky from={from} turn={hours * 15} open />
        <h1 id="top-h" className="hero-name" aria-label={profile.name}>
          <span aria-hidden="true">{first.slice(0, -1)}<span className="hero-perch">{first.slice(-1)}<Observer /></span></span>{' '}
          <span aria-hidden="true">{last}</span>
        </h1>
      </div>

      <div className="hero-ground page">
        <div>
          <p className="hero-line">{profile.line}</p>
          <p className="hero-links">
            <button type="button" className="link" onClick={(e) => mail.open(e.currentTarget)}>Email me</button>
            <a className="link" href="/resume" target="_blank" rel="noopener">Resume</a>
            <a className="link" href="https://github.com/akashsaladi" target="_blank" rel="noopener noreferrer">GitHub</a>
          </p>
        </div>
        <div className="hero-shutter">
          <p>Akash means sky. These are the stars over Amaravati as you opened this page, looking north.</p>
          <label htmlFor="shutter">Camera shutter open for <output htmlFor="shutter">{say(hours)}</output></label>
          <input id="shutter" type="range" min="0" max="12" step="1" value={hours} aria-valuetext={say(hours)} onChange={(e) => setHours(+e.target.value)} />
        </div>
      </div>
    </section>
  );
}
