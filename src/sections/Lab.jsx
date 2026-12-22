import { useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import Glass, { canRefract } from '../components/Glass.jsx';
import { dijkstra } from '../lib/dijkstra.js';
import { Section, Heading } from './common.jsx';

// ---- a piece of glass you can drag ----
const LENS = 168, ZOOM = 1.3;

function Type() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center overflow-hidden px-6 font-display text-[clamp(52px,6.4vw,92px)] font-extrabold leading-[.92] tracking-[-0.04em]" aria-hidden="true">
      <span>Drag</span><span className="text-hot">the glass</span><span>around.</span>
    </div>
  );
}

function GlassDemo() {
  const area = useRef(null);
  const x = useMotionValue(130), y = useMotionValue(120);
  // Browsers that can't bend the page get a plain magnifier: the same words, larger, clipped.
  const cx = useTransform(x, (v) => -v * ZOOM - LENS * (ZOOM - 1) / 2), cy = useTransform(y, (v) => -v * ZOOM - LENS * (ZOOM - 1) / 2);
  const grab = useRef(null);
  const put = (nx, ny) => {
    x.set(Math.min(area.current.clientWidth - LENS, Math.max(0, nx)));
    y.set(Math.min(area.current.clientHeight - LENS, Math.max(0, ny)));
  };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); grab.current = [e.clientX - x.get(), e.clientY - y.get()]; };
  const move = (e) => grab.current && put(e.clientX - grab.current[0], e.clientY - grab.current[1]);
  const up = () => { grab.current = null; };
  const key = (e) => {
    const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (d) { e.preventDefault(); put(x.get() + d[0], y.get() + d[1]); }
  };
  return (
    <div ref={area} className="relative h-[380px] overflow-hidden rounded-2xl border border-line bg-surface">
      <Type />
      <motion.div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ x, y, width: LENS, height: LENS }}
        role="button" tabIndex={0} aria-label="Glass lens, move it with the arrow keys" onKeyDown={key}
        className="absolute left-0 top-0 cursor-grab touch-none rounded-full active:cursor-grabbing">
        {canRefract ? <Glass bezel={60} depth={34} blur={0} split={0.045} smooth={0.7} className="glass-clear" /> : (
          <span className="absolute inset-0 overflow-hidden rounded-full bg-surface shadow-[inset_0_0_0_1px_var(--muted)]">
            <motion.span className="absolute left-0 top-0 origin-top-left" style={{ x: cx, y: cy, scale: ZOOM, width: area.current?.offsetWidth || 560, height: 380 }}><Type /></motion.span>
          </span>
        )}
      </motion.div>
    </div>
  );
}

// ---- shortest path you can pull apart ----
const START = { A: [50, 190], B: [165, 70], C: [185, 290], D: [300, 175], E: [410, 60], F: [430, 300], G: [550, 180] };
const LINKS = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['B', 'E'], ['C', 'F'], ['D', 'E'], ['D', 'F'], ['E', 'G'], ['F', 'G']];
const NAMES = Object.keys(START);

function PathDemo() {
  const svg = useRef(null);
  const [pos, setPos] = useState(START);
  const [held, setHeld] = useState(null);

  const { edges, path, total, order } = useMemo(() => {
    const e = LINKS.map(([a, b]) => [a, b, Math.round(Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]) / 10)]);
    return { edges: e, ...dijkstra(NAMES, e, 'A', 'G') };
  }, [pos]);
  const onPath = (a, b) => { const i = path.indexOf(a), j = path.indexOf(b); return i >= 0 && j >= 0 && Math.abs(i - j) === 1; };

  const put = (n, px, py) => setPos((p) => ({ ...p, [n]: [Math.min(575, Math.max(25, px)), Math.min(355, Math.max(25, py))] }));
  const move = (e) => {
    if (!held) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
    put(held, p.x, p.y);
  };
  const key = (n) => (e) => {
    const d = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
    if (d) { e.preventDefault(); put(n, pos[n][0] + d[0], pos[n][1] + d[1]); }
  };

  return (
    <div className="flex h-[380px] flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <svg ref={svg} viewBox="0 0 600 380" className="min-h-0 w-full flex-1 select-none" onPointerMove={move} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}
        role="group" aria-label="Graph with seven points. Move a point to change the distances.">
        {edges.map(([a, b, w]) => {
          const on = onPath(a, b), mx = (pos[a][0] + pos[b][0]) / 2, my = (pos[a][1] + pos[b][1]) / 2;
          return (
            <g key={a + b}>
              <line x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke={on ? 'var(--hot)' : 'var(--muted)'} strokeOpacity={on ? 1 : 0.45} strokeWidth={on ? 5 : 2} strokeLinecap="round" />
              <circle cx={mx} cy={my} r="15" fill="var(--surface)" />
              <text x={mx} y={my + 5} textAnchor="middle" className="font-mono" fontSize="15" fill={on ? 'var(--ink)' : 'var(--muted)'}>{w}</text>
            </g>
          );
        })}
        {NAMES.map((n) => {
          const on = path.includes(n);
          return (
            <g key={n} tabIndex={0} role="button" aria-label={`Point ${n}, move it with the arrow keys`} onKeyDown={key(n)} style={{ touchAction: 'none' }}
              className="group cursor-grab outline-none active:cursor-grabbing"
              transform={`translate(${pos[n][0]} ${pos[n][1]})`}
              onPointerDown={(e) => { svg.current.setPointerCapture(e.pointerId); setHeld(n); }}>
              <circle r="29" fill="transparent" stroke="var(--ink)" strokeWidth="2" className="opacity-0 group-focus-visible:opacity-100" />
              <circle r="21" fill={on ? 'var(--hot)' : 'var(--raised)'} stroke={on ? 'var(--hot)' : 'var(--muted)'} strokeWidth="2" />
              <text y="6" textAnchor="middle" fontSize="17" fontWeight="700" fill={on ? 'var(--on-hot)' : 'var(--ink)'}>{n}</text>
            </g>
          );
        })}
      </svg>
      <p className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line px-5 py-3 font-mono text-[13px]">
        <span>{path.join(' → ')} <span className="text-muted">= {total}</span></span>
        <span className="text-muted">checked {order.length} of {NAMES.length} points</span>
      </p>
    </div>
  );
}

export default function Lab() {
  return (
    <Section id="lab">
      <Heading id="lab" index="02" soft="Both run in your browser.">Try it.</Heading>
      <div className="grid gap-x-6 gap-y-12 lg:grid-cols-2">
        <figure className="min-w-0">
          <GlassDemo />
          <figcaption className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-muted">
            <strong className="font-semibold text-ink">Liquid glass.</strong> The rim bends whatever is behind it and splits the colours a little. The dock and the project tabs use the same lens.
          </figcaption>
        </figure>
        <figure className="min-w-0">
          <PathDemo />
          <figcaption className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-muted">
            <strong className="font-semibold text-ink">Shortest path.</strong> Drag any point. The distances change and Dijkstra’s algorithm finds the way from A to G again.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
