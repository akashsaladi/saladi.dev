import { Link } from 'react-router-dom';
import SpaceScene from '../components/SpaceScene.jsx';
import { useMail } from '../components/MailMenu.jsx';

// A plain hello first, then one living picture under it.
export default function Hero() {
  const mail = useMail();
  return (
    <section id="top" aria-labelledby="top-h" className="hero">
      <div className="page hero-text">
        <h1 id="top-h">Hi, I’m Akash Saladi.</h1>
        <p className="hero-line">I build <b>websites and apps</b>, teach <b>small machines to see</b>, and run <b>student events</b>. I study computer science at SRM University AP.</p>
        <p className="hero-links">
          <Link className="solid" to="/portfolio#projects">See my projects</Link>
          <button type="button" className="link" onClick={(e) => mail.open(e.currentTarget)}>Email me</button>
          <a className="link" href="/resume" target="_blank" rel="noopener">Resume</a>
        </p>
      </div>
      <div className="hero-scene">
        <SpaceScene name="tidal" />
        <p className="page">Akash means sky.</p>
      </div>
    </section>
  );
}
