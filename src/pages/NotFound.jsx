import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ScrambleText } from '../components/rewamp/TextEffects.jsx';
import SpotlightGrid from '../components/rewamp/SpotlightGrid.jsx';
import { profile } from '../data/profile.js';

export default function NotFound({ onSearch }) {
  useEffect(() => { document.title = `Page not found · ${profile.name}`; }, []);
  return (
    <main id="main">
      <SpotlightGrid className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
        <p className="relative font-mono text-[13px] text-muted">404</p>
        <ScrambleText as="h1" text="Nothing here" className="relative mt-2 block font-display text-[40px] font-extrabold tracking-tight" />
        <p className="relative mt-2 max-w-[34ch] text-[15px] text-muted">
          This page doesn’t exist, or it moved when the site was rebuilt.
        </p>
        <div className="relative mt-6 flex gap-2">
          <Link to="/portfolio" className="rounded-full bg-ink px-5 py-2.5 text-[15px] font-bold text-bg">Go to the portfolio</Link>
          <button type="button" onClick={onSearch} className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-[15px] font-bold hover:bg-raised">
            Search
          </button>
        </div>
      </SpotlightGrid>
    </main>
  );
}
