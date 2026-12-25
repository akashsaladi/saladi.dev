import { Link } from 'react-router-dom';
import Photo from '../components/Photo.jsx';
import { slug } from '../components/Palette.jsx';
import { useMail } from '../components/MailMenu.jsx';
import { certifications, education, eventPhotos, events, experience, profile, skills, socials } from '../data/profile.js';

// The end credits: what I did on the left, where and when on the right.
const HERE = { 'Interdisciplinary Project (IDP)': 'work-number-plate-reader', 'Summer Research Intern': 'work-pest-detector', 'Undergraduate Researcher': 'work-quantum-anomaly-detection' };
const Line = ({ what, children, id }) => <div className="credit" id={id}><dt>{what}</dt><dd>{children}</dd></div>;

export default function Night() {
  const mail = useMail(), ngis = events[1];
  return (
    <section data-chapter="night" className="chapter night" aria-label="About me and contact">
      <img src="/images/film/night.jpg" alt="" className="still" loading="lazy" decoding="async" />
      <div className="credits" id="about">
        <span id="record" />
        <h2>About me</h2>
        <h3 id="experience">Experience</h3><span id="milestones" />
        <dl>
          {experience.map((r) => <Line key={r.title} what={r.title}>{HERE[r.title] ? <Link className="link" to={`/portfolio#${HERE[r.title]}`}>{r.where}</Link> : r.where}{!r.where.includes(r.when) && <span>{r.when}</span>}</Line>)}
          <Line what={ngis.role} id="ngis-2026">{ngis.name}<span>{ngis.when}. A national workshop with {ngis.stats[0].value} participants from {ngis.stats[1].value} institutions. I looked after logistics, branding and volunteers.</span></Line>
        </dl>
        <div className="photos">{eventPhotos.map((p) => <Photo key={p.file} {...p} />)}</div>
        <h3 id="education">Education</h3>
        <dl>{education.map((r) => <Line key={r.title} what={r.title}>{r.where}<span>{r.when}</span>{r.text && <span>{r.text}</span>}</Line>)}</dl>
        <h3 id="certificates">Certificates</h3>
        <dl>{certifications.map((c) => <Line key={c.title} id={`cert-${slug(c.title)}`} what={c.issuer}><a className="link" href={c.href} target="_blank" rel="noopener noreferrer">{c.title}<span className="sr-only">. {c.cta}</span></a><span>{c.year}{c.note && `. ${c.note}`}</span></Line>)}</dl>
        <h3 id="skills">Tools I use</h3>
        <dl>{skills.map((g) => <Line key={g.group} what={g.group}>{g.items.join(', ')}</Line>)}</dl>
        <p className="credits-more"><Link className="solid" to="/projects">See all projects</Link></p>
      </div>
      <div className="contact" id="contact">
        <h2>Write to me</h2>
        <a className="contact-mail" href={`mailto:${profile.email}`}>{profile.email}</a>
        <p className="row">
          <button type="button" className="link" onClick={(e) => mail.open(e.currentTarget)}>Pick a mail app</button>
          <a className="link" href="/resume" target="_blank" rel="noopener">Resume</a>
          {socials.map((s) => <a key={s.label} className="link" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
        </p>
        <Photo file={profile.portrait.file} note={`${profile.name}, portrait`} className="contact-photo" />
        <footer>© {new Date().getFullYear()} {profile.fullName}</footer>
      </div>
    </section>
  );
}
