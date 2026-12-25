import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sky from '../components/Sky.jsx';
import { siderealDeg } from '../lib/sky.js';
import { profile } from '../data/profile.js';

const FROM = siderealDeg();

export default function NotFound({ onSearch }) {
  useEffect(() => { document.title = `Page not found · ${profile.name}`; }, []);
  return (
    <main id="main" className="lost sky">
      <Sky from={FROM} turn={0} />
      <div className="page">
        <h1 className="lost-h">Nothing here</h1>
        <p>This page doesn’t exist, or it moved when the site was rebuilt.</p>
        <p className="links"><Link to="/portfolio" className="link">Go to the portfolio</Link><button type="button" className="link" onClick={onSearch}>Search</button></p>
      </div>
    </main>
  );
}
