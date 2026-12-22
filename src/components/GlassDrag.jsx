import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import Glass, { canRefract } from './Glass.jsx';

const ZOOM = 1.3;
const lensFor = (w) => (w < 480 ? 116 : 168);

// A panel with a round piece of glass on top that you can drag, or move with the arrow keys.
// `at` is where the glass starts, as a share of the free space. Browsers that can't bend the
// page get a plain magnifier: the same picture, larger, clipped to the circle.
export default function GlassDrag({ children, at = [0.6, 0.6], className = '', back = '' }) {
  const area = useRef(null);
  const grab = useRef(null);
  const share = useRef(at);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const x = useMotionValue(0), y = useMotionValue(0);
  const lens = lensFor(size.w), shift = lens * (ZOOM - 1) / 2;
  const cx = useTransform(x, (v) => -v * ZOOM - shift), cy = useTransform(y, (v) => -v * ZOOM - shift);

  const put = (nx, ny) => {
    const d = lensFor(area.current.clientWidth), w = area.current.clientWidth - d, h = area.current.clientHeight - d;
    x.set(Math.min(w, Math.max(0, nx))); y.set(Math.min(h, Math.max(0, ny)));
    share.current = [x.get() / w, y.get() / h];
  };
  // Keep the glass in the same spot of the picture when the panel changes size.
  useLayoutEffect(() => {
    const read = () => {
      const { clientWidth: w, clientHeight: h } = area.current;
      setSize({ w, h });
      put((w - lensFor(w)) * share.current[0], (h - lensFor(w)) * share.current[1]);
    };
    read();
    const ro = new ResizeObserver(read); ro.observe(area.current);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); grab.current = [e.clientX - x.get(), e.clientY - y.get()]; };
  const move = (e) => grab.current && put(e.clientX - grab.current[0], e.clientY - grab.current[1]);
  const up = () => { grab.current = null; };
  const key = (e) => {
    const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (d) { e.preventDefault(); put(x.get() + d[0], y.get() + d[1]); }
  };

  return (
    <div ref={area} className={`relative overflow-hidden ${back} ${className}`}>
      {children}
      <motion.div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
        style={{ x, y, width: lens, height: lens }} role="button" tabIndex={0} aria-label="Piece of glass, move it with the arrow keys"
        className="absolute left-0 top-0 cursor-grab touch-none rounded-full active:cursor-grabbing">
        {canRefract ? <Glass bezel={lens * 0.36} depth={lens * 0.2} blur={0} split={0.045} smooth={0.7} className="glass-clear" /> : (
          <span aria-hidden="true" className={`absolute inset-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_currentColor] ${back}`}>
            <motion.span className="absolute left-0 top-0 block origin-top-left" style={{ x: cx, y: cy, scale: ZOOM, width: size.w, height: size.h }}>{children}</motion.span>
          </span>
        )}
      </motion.div>
    </div>
  );
}
