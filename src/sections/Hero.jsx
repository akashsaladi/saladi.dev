import { useState } from 'react';
import Sky from '../components/Sky.jsx';
import Observer from '../components/Observer.jsx';
import { useMail } from '../components/MailMenu.jsx';
import { profile } from '../data/profile.js';

const say = (h) => (h === 0 ? 'a moment' : h === 1 ? '1 hour' : `${h} hours`);

// Who and what first, at the top. The sky fills the screen behind it and turns around a point
// beside the text, above someone out photographing it.
export default function Hero({ from }) {
  const mail = useMail();
  const [hours, setHours] = useState(3);

  return (
    <section id="top" aria-labelledby="top-h" className="hero sky">
      <div className="hero-stars"><Sky from={from} turn={hours * 15} open /></div>

      <div className="page hero-text">
        <h1 id="top-h">{profile.name}</h1>
        <p className="hero-line">{profile.line}</p>
        <p className="hero-links">
          <a className="solid" href="#work">See my work</a>
          <button type="button" className="link" onClick={(e) => mail.open(e.currentTarget)}>Email me</button>
          <a className="link" href="/resume" target="_blank" rel="noopener">Resume</a>
        </p>
      </div>

      <div className="hero-land">
        <Observer />
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 128C170 150 330 146 520 112C700 80 850 44 1010 40C1170 36 1300 74 1440 62V200H0Z" /></svg>
        <div className="page">
          <div className="hero-shutter">
            <label htmlFor="shutter">Akash means sky. This is the real one over my campus now, with the shutter open for <output htmlFor="shutter">{say(hours)}</output>.</label>
            <input id="shutter" type="range" min="0" max="12" step="1" value={hours} aria-label="Hours the camera shutter stays open" aria-valuetext={say(hours)} onChange={(e) => setHours(+e.target.value)} />
          </div>
        </div>
      </div>
    </section>
  );
}
