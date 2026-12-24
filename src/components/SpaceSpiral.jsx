import { useEffect, useRef } from 'react';

const DIR = '/images/space/spiral';

// Space Spiral from backdrops.fun by Palak Sharma (MIT, notice in public/third-party.txt),
// recorded from the original scene at full HD. It loads when you get near and plays while on
// screen. With reduced motion or data saver the still picture stays.
export default function SpaceSpiral() {
  const video = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
    const el = video.current;
    let seen = false;
    // Browsers only allow silent videos to start by themselves, and React leaves the attribute out.
    el.muted = true; el.defaultMuted = true;
    const play = () => { if (seen && el.paused) el.play().catch(() => {}); };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); el.preload = 'auto'; el.src = `${DIR}${innerWidth < 700 ? '-small' : ''}.mp4`; play(); } }, { rootMargin: '150% 0px' });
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
  }, []);
  return <video ref={video} className="spiral" poster={`${DIR}.jpg`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture />;
}
