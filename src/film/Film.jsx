import { useEffect, useRef, useState } from 'react';
import { CHAPTERS } from './chapters.js';

// Runs the film behind the page. It reads the scroll position once a frame, tells every chapter how
// far through it we are (--t) and which words are on, and hands the same numbers to the engine.
const clampT = (x) => Math.min(1, Math.max(0, x));
const canPlay = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return false;
  try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; }
};

export default function Film({ onEvent, onStill, filmRef }) {
  const canvas = useRef(null), event = useRef(onEvent);
  const [play] = useState(canPlay), [live, setLive] = useState(false), [place, setPlace] = useState('clouds');
  event.current = onEvent;

  useEffect(() => { document.documentElement.toggleAttribute('data-still', !play); onStill(!play); return () => document.documentElement.removeAttribute('data-still'); }, [play, onStill]);

  useEffect(() => {
    const parts = CHAPTERS.map((c) => document.querySelector(`[data-chapter="${c.id}"]`)), words = parts.map((p) => [...p.querySelectorAll('[data-from]')]);
    const sun = document.querySelector('.nav-sun'), clock = document.querySelector('.nav-clock'), root = document.documentElement;
    let box = [], minute = -1, now = -1, stops = [];
    const measure = () => {
      box = parts.map((p) => [p.offsetTop, p.offsetHeight]);
      const bar = sun?.offsetParent; stops = bar ? CHAPTERS.map((c) => { const a = bar.querySelector(`[data-stop="${c.id}"]`); return a ? a.offsetLeft + a.offsetWidth / 2 + a.offsetParent.offsetLeft * (a.offsetParent === bar ? 0 : 1) : null; }) : [];
    };
    const read = () => {
      const y = scrollY; let i = box.length - 1; while (i > 0 && y < box[i][0]) i--;
      const [top, high] = box[i], t = clampT((y - top) / Math.max(1, i === box.length - 1 ? high - innerHeight : high)), c = CHAPTERS[i];
      if (play) {
        parts[i].style.setProperty('--t', t.toFixed(4));
        if (i !== now) { parts.forEach((p, k) => { p.toggleAttribute('data-now', k === i); if (k !== i) { p.style.setProperty('--t', k < i ? 1 : 0); words[k].forEach((w) => w.removeAttribute('data-on')); } }); root.dataset.at = c.id; now = i; setPlace(c.id); }
        words[i].forEach((w) => w.toggleAttribute('data-on', t >= +w.dataset.from && t < +w.dataset.to));
      } else if (i !== now) { root.dataset.at = c.id; now = i; }
      const hour = c.from + (c.to - c.from) * t, m = Math.floor((hour % 24) * 60);
      if (m !== minute) { minute = m; if (clock) clock.textContent = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
      if (sun && stops[i] != null) { const a = stops[i], b = stops[i + 1] ?? a; sun.style.transform = `translateX(${(a + (b - a) * Math.max(0, t - 0.5) - (i ? (a - (stops[i - 1] ?? a)) * Math.max(0, 0.5 - t) : 0)).toFixed(1)}px)`; sun.toggleAttribute('data-moon', hour > 18.7); }
      return { index: i, t };
    };
    measure(); read();
    const ro = new ResizeObserver(() => { measure(); read(); }); parts.forEach((p) => ro.observe(p)); ro.observe(document.body);
    document.fonts?.ready.then(() => { measure(); read(); });
    if (!play) { addEventListener('scroll', read, { passive: true }); return () => { ro.disconnect(); removeEventListener('scroll', read); }; }

    let film, dead = false;
    const small = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
    // The words come first; the film's code starts loading once they are on screen.
    const start = setTimeout(() => import('./engine.js').then(({ createFilm }) => {
      if (dead) return;
      film = createFilm(canvas.current, { read, quality: small ? 'low' : 'high', onLive: setLive, onLite: () => root.setAttribute('data-lite', ''), onEvent: (...a) => event.current(...a) });
      filmRef.current = film; film.start();
    }).catch(() => { root.setAttribute('data-still', ''); onStill(true); }), 60);
    addEventListener('scroll', read, { passive: true });
    return () => { dead = true; clearTimeout(start); ro.disconnect(); removeEventListener('scroll', read); film?.stop(); filmRef.current = null; delete root.dataset.at; };
  }, [play, filmRef, onStill]);

  return (
    <div className="film" aria-hidden="true">
      <img src={`/images/film/${place}.jpg`} alt="" className="film-first" />
      {play && <canvas ref={canvas} data-ready={live || undefined} />}
    </div>
  );
}
