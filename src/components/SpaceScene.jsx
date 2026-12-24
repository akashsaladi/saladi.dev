import { useEffect, useRef } from 'react';

// Space Tidal and Space Spiral from backdrops.fun by Palak Sharma (MIT, notice in public/third-party.txt),
// recorded from the original scenes at full HD. It loads when you get near and plays while on
// screen. With reduced motion or data saver the still picture stays.
export default function SpaceScene({ name }) {
  const file = `/images/space/${name}`;
  const video = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
    const el = video.current;
    let seen = false;
    // Browsers only allow silent videos to start by themselves, and React leaves the attribute out.
    el.muted = true; el.defaultMuted = true;
    const play = () => { if (seen && el.paused) el.play().catch(() => {}); };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); el.preload = 'auto'; el.src = `${file}${innerWidth < 700 ? '-small' : ''}.mp4`; play(); } }, { rootMargin: '150% 0px' });
    const on = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) play(); else el.pause(); });
    near.observe(el); on.observe(el);
    // If the first try is refused (battery saver, slow load), try again when it can.
    const again = ['pointerdown', 'keydown', 'scroll', 'visibilitychange'];
    again.forEach((n) => document.addEventListener(n, play, { passive: true }));
    el.addEventListener('canplay', play);
    return () => {
      near.disconnect(); on.disconnect(); el.pause(); el.removeEventListener('canplay', play);
      again.forEach((n) => document.removeEventListener(n, play));
    };
  }, [file]);
  return <video ref={video} className="scene" poster={`${file}.jpg`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture />;
}
