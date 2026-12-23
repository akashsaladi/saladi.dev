import { slug } from '../components/Palette.jsx';
import { posts, certifications, skills, education } from '../data/profile.js';

export const postId = (p) => `milestone-${slug(`${p.kind} ${p.date}`)}`;

// The checkable facts, plainly: when, what, and where to verify it.
export default function Record() {
  return (
    <section id="record" aria-labelledby="record-h" className="page record">
      <h2 id="record-h" className="title">On the record</h2>

      <div id="certificates" className="record-part">
        <h3>Certificates</h3>
        <ul>
          {certifications.map((c) => (
            <li key={c.title} id={`cert-${slug(c.title)}`}>
              <a className="link" href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`${c.title}. ${c.cta}`}>{c.title}</a>
              <span>{c.issuer}, {c.year}{c.note && `. ${c.note}`}</span>
            </li>
          ))}
        </ul>
      </div>

      <div id="milestones" className="record-part">
        <h3>Milestones</h3>
        <ol>
          {posts.map((p) => (
            <li key={postId(p)} id={postId(p)}><time>{p.date}</time><span>{p.text}</span></li>
          ))}
        </ol>
      </div>

      <div id="education" className="record-part">
        <h3>Education</h3>
        <ol>
          {education.map((e) => <li key={e.title}><time>{e.when}</time><span>{e.title}, {e.where}</span></li>)}
        </ol>
      </div>

      <div id="skills" className="record-part">
        <h3>Tools I use</h3>
        <dl>{skills.map((g) => <div key={g.group}><dt>{g.group}</dt><dd>{g.items.join(', ')}</dd></div>)}</dl>
      </div>
    </section>
  );
}
