import { useEffect, useRef } from 'react';

// Calls `fn` once, the first time the element is properly on screen. Returns the ref to attach.
export function useSeen(fn, share = 0.5) {
  const ref = useRef(null), latest = useRef(fn);
  latest.current = fn;
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); latest.current(); } }, { threshold: share });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [share]);
  return ref;
}
