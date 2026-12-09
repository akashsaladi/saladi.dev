import { useState } from 'react';
import { profile } from '../data/profile.js';

// Akash's photo from public/images/avatar.jpg. Until that file exists, a lettered circle
// in the accent colour stands in (the big profile header shows the named placeholder instead).
export default function Avatar({ size = 40, className = '' }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-hot font-display font-extrabold text-on-hot ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {profile.name[0]}
      {!missing && (
        <img src={`/images/${profile.avatar.file}`} alt="" loading="lazy" decoding="async" draggable={false}
          onError={() => setMissing(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}
