import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';

// Liquid glass for the page itself. The look follows bilalgursen/liquid-glass (MIT), but this is
// a small version of its own: a picture of the lens is drawn on a canvas, and an SVG filter uses
// it to bend whatever is behind the element. Only Chromium browsers can run an SVG filter on the
// backdrop, so the others get frosted glass with the same shape and rim, or
// a clear tint where blur is 0 and something underneath has to stay readable.
export const canRefract = typeof navigator !== 'undefined' && !matchMedia('(pointer: coarse)').matches
  && !!navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand));

// Red holds the sideways push and green the up/down push for every pixel; 128 means "leave it".
const maps = new Map();
function lensMap(w, h, bezel) {
  const key = `${w}x${h}x${bezel}`;
  if (maps.has(key)) return maps.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), r = Math.min(w, h) / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // Distance from the pill's centre line gives both the depth and the direction of the edge.
    const px = x + .5, py = y + .5;
    const cx = Math.min(Math.max(px, r), w - r), cy = Math.min(Math.max(py, r), h - r);
    const dx = px - cx, dy = py - cy, len = Math.hypot(dx, dy) || 1;
    const e = Math.min(1, Math.max(0, 1 - (r - len) / bezel));
    const bend = e * e * e, i = (y * w + x) * 4;
    img.data[i] = 128 - (dx / len) * bend * 127;
    img.data[i + 1] = 128 - (dy / len) * bend * 127;
    img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  if (maps.size > 60) maps.clear();
  const url = c.toDataURL();
  maps.set(key, url);
  return url;
}

// Fills its positioned parent. `depth` is how far the rim bends the page, in pixels.
export default function Glass({ className = '', bezel = 16, depth = 22, blur = 1.5, split = 0.14, smooth = 0.3 }) {
  const id = `lens-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const el = useRef(null);
  const [size, setSize] = useState(null);

  useLayoutEffect(() => {
    if (!canRefract) return;
    const read = () => { const w = el.current.offsetWidth, h = el.current.offsetHeight; if (w && h) setSize((s) => (s?.w === w && s?.h === h ? s : { w, h })); };
    read();
    const ro = new ResizeObserver(read); ro.observe(el.current);
    return () => ro.disconnect();
  }, []);

  // While the size is changing the old map is stretched to fit. The new one is swapped in once the
  // size rests and the picture is decoded, otherwise the glass goes blank for a frame or two.
  const [map, setMap] = useState(null);
  useEffect(() => {
    if (!size) return;
    let live = true;
    const t = setTimeout(() => {
      const url = lensMap(size.w, size.h, Math.min(bezel, size.h / 2)), pic = new Image();
      pic.src = url;
      pic.decode().then(() => live && setMap(url), () => {});
    }, map ? 140 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [size, bezel]); // eslint-disable-line react-hooks/exhaustive-deps

  const filter = size && map ? `url(#${id})` : blur ? `blur(${Math.max(blur * 5, 10)}px) saturate(1.5)` : 'none';
  const channel = (k) => [0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => (r === k && c === k ? 1 : 0)).join(' ')).join(' ') + ' 0 0 0 1 0';
  return (
    <>
      {size && map && (
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <filter id={id} x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="map" />
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="src" />
            {split === 0 ? (
              // One bend for all colours: a third of the work, for glass that stays on screen.
              <feDisplacementMap in="src" in2="map" scale={depth * 2} xChannelSelector="R" yChannelSelector="G" />
            ) : (
              // Each colour bends by a slightly different amount, like light through a real edge.
              <>
                <feDisplacementMap in="src" in2="map" scale={depth * 2 * (1 + split)} xChannelSelector="R" yChannelSelector="G" result="d0" />
                <feColorMatrix in="d0" values={channel(0)} result="r" />
                <feDisplacementMap in="src" in2="map" scale={depth * 2} xChannelSelector="R" yChannelSelector="G" result="d1" />
                <feColorMatrix in="d1" values={channel(1)} result="g" />
                <feDisplacementMap in="src" in2="map" scale={depth * 2 * (1 - split)} xChannelSelector="R" yChannelSelector="G" result="d2" />
                <feColorMatrix in="d2" values={channel(2)} result="b" />
                <feBlend in="r" in2="g" mode="screen" result="rg" />
                <feBlend in="rg" in2="b" mode="screen" result="rgb" />
                <feGaussianBlur in="rgb" stdDeviation={smooth} />
              </>
            )}
          </filter>
        </svg>
      )}
      <span ref={el} aria-hidden="true" className={`glass pointer-events-none absolute inset-0 rounded-full ${className}`}
        style={{ backdropFilter: filter, WebkitBackdropFilter: filter }} />
    </>
  );
}

// A lens that slides to the selected item of a row and bends the ones it passes over. Put it last
// inside a positioned parent and mark the selected item with data-lens="on".
export function TravellingLens({ active, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [box, setBox] = useState(null);
  const squash = useAnimationControls();

  useLayoutEffect(() => {
    const row = ref.current.parentElement;
    const read = () => {
      const on = row.querySelector('[data-lens="on"]');
      setBox(on ? { x: on.offsetLeft, y: on.offsetTop, width: on.offsetWidth, height: on.offsetHeight } : null);
    };
    read();
    const ro = new ResizeObserver(read); ro.observe(row);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    if (!reduce) squash.start({ scaleX: [1, 1.16, 0.97, 1], scaleY: [1, 1.1, 0.98, 1], transition: { duration: 0.5, ease: 'easeOut' } });
  }, [active, reduce, squash]);

  return (
    <span ref={ref} aria-hidden="true" className="contents">
      {box && (
        <motion.span className="pointer-events-none absolute left-0 top-0 z-10" initial={box} animate={box}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}>
          <motion.span className="absolute inset-0" animate={squash}>
            <Glass bezel={13} depth={9} blur={0} className={`glass-lens ${className}`} />
          </motion.span>
        </motion.span>
      )}
    </span>
  );
}
