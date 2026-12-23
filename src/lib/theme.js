import { useCallback, useEffect, useState } from 'react';

// Shared with the old site: same localStorage key, dark by default.
const KEY = 'saladi-theme';
const read = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#eef2f4' : '#080d18');
  try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode: theme just won't persist */ }
  window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
}

export function useTheme() {
  const [theme, setTheme] = useState(read);

  useEffect(() => {
    const on = (e) => setTheme(e.detail);
    window.addEventListener('themechange', on);
    return () => window.removeEventListener('themechange', on);
  }, []);

  // Switch with a circular reveal growing from `origin` (an element or {x, y}).
  const change = useCallback((next, origin) => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) return apply(next);
    let x = innerWidth / 2, y = innerHeight / 2;
    if (origin?.getBoundingClientRect) {
      const r = origin.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2;
    } else if (origin) ({ x, y } = origin);
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => apply(next)).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});
  }, []);

  const toggle = useCallback((origin) => change(read() === 'light' ? 'dark' : 'light', origin), [change]);
  return { theme, isLight: theme === 'light', setTheme: change, toggle };
}
