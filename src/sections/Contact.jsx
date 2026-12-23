import { useEffect, useRef, useState } from 'react';
import SpaceSpiral from '../components/SpaceSpiral.jsx';
import Photo from '../components/Photo.jsx';
import { useMail } from '../components/MailMenu.jsx';
import { profile, socials } from '../data/profile.js';

const DEG_PER_MIN = 0.25068; // one turn per sidereal day

// How long this visit has lasted, which is also how far the real sky has turned.
function useVisit(ref) {
  const [min, setMin] = useState(0);
  useEffect(() => {
    let t;
    const read = () => setMin(performance.now() / 60000);
    const io = new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) { read(); t = setInterval(read, 10000); } });
    io.observe(ref.current);
    return () => { clearInterval(t); io.disconnect(); };
  }, [ref]);
  return min;
}

export default function Contact() {
  const mail = useMail(), box = useRef(null), min = useVisit(box);
  const whole = Math.max(1, Math.round(min));
  return (
    <section ref={box} id="contact" aria-labelledby="contact-h" className="contact">
      <SpaceSpiral />
      <div className="page contact-in">
        <h2 id="contact-h" className="title">Write to me</h2>
        <a className="contact-mail" href={`mailto:${profile.email}`}>{profile.email}</a>
        <p className="links">
          <button type="button" className="link" onClick={(e) => mail.open(e.currentTarget)}>Pick a mail app</button>
          <a className="link" href="/resume" target="_blank" rel="noopener">Resume</a>
          {socials.map((s) => <a key={s.label} className="link" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
        </p>
        <Photo file={profile.portrait.file} note={`${profile.name}, portrait`} className="contact-photo" />
      </div>
      <footer className="page contact-foot">
        <p>You’ve been here {whole === 1 ? 'about a minute' : `about ${whole} minutes`}. In that time the sky over Amaravati turned {(min * DEG_PER_MIN).toFixed(1)}°.</p>
        <p>© {new Date().getFullYear()} {profile.fullName}</p>
      </footer>
    </section>
  );
}
