import { useEffect, useRef } from 'react';

const DIR = '/images/space/spiral';

// Space Spiral from backdrops.fun by Palak Sharma (MIT, notice in public/third-party.txt).
// A recording of the scene, not the scene itself, so it stays light on phones. It loads and plays
// only while on screen; with reduced motion or data saver the still picture stays.
export default function SpaceSpiral() {
  const video = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
    const el = video.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); });
    io.observe(el);
    return () => { io.disconnect(); el.pause(); };
  }, []);
  return (
    <video ref={video} className="spiral" muted loop playsInline preload="none" poster={`${DIR}.jpg`} aria-hidden="true" tabIndex={-1} disablePictureInPicture>
      <source src={`${DIR}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.08"' />
      <source src={`${DIR}.mp4`} type="video/mp4" />
    </video>
  );
}
