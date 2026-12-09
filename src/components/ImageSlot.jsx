import { useState } from 'react';
import { ImagePlus } from 'lucide-react';

// A picture that isn't there yet. Drop a file named `file` into public/images/ and it shows
// up here by itself; until then a labelled placeholder says exactly which file goes where
// (or nothing at all, with hideMissing, for optional pictures like the banner).
export default function ImageSlot({ file, note, alt = '', ratio = '16 / 9', className = '', rounded = 'rounded-2xl', compact = false, hideMissing = false }) {
  const [state, setState] = useState('loading');   // loading | ok | missing
  const src = `/images/${file}`;

  return (
    <div className={`relative overflow-hidden ${rounded} ${className}`} style={{ aspectRatio: ratio }}>
      {state !== 'missing' && (
        <img
          src={src} alt={alt} loading="lazy" decoding="async" draggable={false}
          onLoad={() => setState('ok')} onError={() => setState('missing')}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      {state !== 'ok' && !hideMissing && (
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-1.5 border border-dashed border-muted/40 bg-raised/60 p-3 text-center ${rounded}`}
             role="img" aria-label={alt || `Placeholder for ${file}`}>
          <ImagePlus className="h-5 w-5 text-muted" strokeWidth={1.6} aria-hidden="true" />
          <span className="font-mono text-[11px] text-ink">images/{file}</span>
          {!compact && note && <span className="max-w-[26ch] text-[11px] leading-snug text-muted">{note}</span>}
        </div>
      )}
    </div>
  );
}
