import { useCallback, useEffect, useRef, useState } from 'react';

// A leaf the way a very small camera sees it: big blocks. Moving over it reads that patch at a
// finer grid, and somewhere on it there is a red cotton bug. Drawn for this page, not a photo.
const BUG = { wide: [0.71, 0.4], tall: [0.66, 0.66] };

function leaf(u, v, ratio, at) {
  const x = (u - 0.5) * ratio, y = v - 0.5, side = y * 0.92 - x * 0.32, along = x * 0.92 + y * 0.32, off = Math.abs(side);
  let s = 0.4 + 0.09 * Math.sin(along * 5 + side * 3) - off * 0.3;
  const rib = Math.abs((((along * 5 - off * 5) % 1) + 1) % 1 - 0.5);
  if (rib < 0.07) s += 0.17;
  if (off < 0.018) s += 0.32;
  s += 0.05 * Math.sin(u * 19 + Math.sin(v * 13) * 2) * Math.sin(v * 17 + u * 7); // uneven light on the leaf
  const small = Math.abs((((along * 22 + off * 9) % 1) + 1) % 1 - 0.5);
  if (small < 0.045) s += 0.05;

  const bx = (u - at[0]) * ratio, by = v - at[1], X = bx * 0.86 + by * 0.5, Y = -bx * 0.5 + by * 0.86;
  // A red cotton bug: long red body, black head, dark wing tips, one spot on each wing.
  const body = (X * X) / 0.0046 + (Y * Y) / 0.00078;
  if (body < 1) {
    if (X > 0.043) return [34, 20, 18];
    if (X < -0.03) return [34, 20, 18];
    if (Math.abs(X - 0.022) < 0.0022) return [245, 226, 200];                       // pale collar
    if (Math.hypot(X + 0.006, Math.abs(Y) - 0.0115) < 0.0062) return [34, 20, 18];
    if (X < 0.02 && Math.abs(Math.abs(Y) - (0.02 - X) * 0.3) < 0.0018) return [120, 30, 16]; // folded wings
    return [222 - body * 34, 62, 34];
  }
  const feeler = X > 0.06 && X < 0.112 && Math.abs(Math.abs(Y) - (X - 0.055) * 0.55) < 0.0026;
  const leg = Math.min(...[[-0.012, -0.7], [0.014, -0.15], [0.036, 0.6]].map(([at0, lean]) => Math.abs(X - at0 - (Math.abs(Y) - 0.02) * lean)));
  if (feeler || (leg < 0.0032 && Math.abs(Y) < 0.066)) return [34, 20, 18];
  return [10 + s * 62, 66 + s * 118, 40 + s * 56];
}

// The whole leaf at the coarse grid. Each block is the average of what it covers, like a real
// sensor, so veins and the insect's outline survive. Kept until the size changes.
function coarse(W, H, cell, bug) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(W / cell); c.height = Math.ceil(H / cell);
  const g = c.getContext('2d'), img = g.createImageData(c.width, c.height);
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
    const sum = [0, 0, 0];
    for (let n = 0; n < 16; n++) {
      const px = leaf(((i + ((n % 4) + 0.5) / 4) * cell) / W, ((j + ((n >> 2) + 0.5) / 4) * cell) / H, W / H, bug);
      for (let k = 0; k < 3; k++) sum[k] += px[k] / 16;
    }
    img.data.set([...sum, 255], (j * c.width + i) * 4);
  }
  g.putImageData(img, 0, 0);
  return c;
}

export default function PestFinder() {
  const canvas = useRef(null), at = useRef([0.3, 0.45]), raf = useRef(0), base = useRef(null);
  const [found, setFound] = useState(false);
  const touch = matchMedia('(pointer: coarse)').matches;

  const draw = useCallback(() => {
    const el = canvas.current; if (!el) return;
    const W = el.clientWidth, H = el.clientHeight; if (!W) return;
    const ctx = el.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    if (el.width !== Math.round(W * dpr)) el.width = Math.round(W * dpr);
    if (el.height !== Math.round(H * dpr)) el.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cell = Math.max(10, Math.round(W / 84)), ratio = W / H, bug = W < 700 ? BUG.tall : BUG.wide;
    const patch = (cx, cy, n, size) => {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = cx + i * size, y = cy + j * size;
        if (x >= W || y >= H || x + size <= 0 || y + size <= 0) continue;
        const [r, g, b] = leaf((x + size / 2) / W, (y + size / 2) / H, ratio, bug);
        ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; ctx.fillRect(x, y, size + 0.6, size + 0.6);
      }
    };
    if (base.current?.key !== `${W}x${H}`) base.current = { key: `${W}x${H}`, pic: coarse(W, H, cell, bug) };
    const { pic } = base.current;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pic, 0, 0, pic.width * cell, pic.height * cell);
    const gx = Math.floor((at.current[0] * W) / cell), gy = Math.floor((at.current[1] * H) / cell);
    patch((gx - 7) * cell, (gy - 7) * cell, 15 * 2, cell / 2);
    patch((gx - 5) * cell, (gy - 5) * cell, 11 * 5, cell / 5);
    setFound(Math.abs(at.current[0] - bug[0]) * W < cell * 4.5 && Math.abs(at.current[1] - bug[1]) * H < cell * 4.5);
  }, []);

  const go = (x, y) => {
    at.current = [Math.min(0.99, Math.max(0.01, x)), Math.min(0.99, Math.max(0.01, y))];
    cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(draw);
  };
  const over = (e) => { const r = canvas.current.getBoundingClientRect(); go((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  const key = (e) => {
    const d = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.06], ArrowDown: [0, 0.06] }[e.key];
    if (d) { e.preventDefault(); go(at.current[0] + d[0], at.current[1] + d[1]); }
  };

  useEffect(() => {
    draw();
    const ro = new ResizeObserver(draw); ro.observe(canvas.current);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, [draw]);

  return (
    <div className="leaf">
      <canvas ref={canvas} tabIndex={0} role="application" aria-label="A leaf seen by a tiny camera. Use the arrow keys to look closer and find the pest."
        onPointerMove={over} onPointerDown={over} onKeyDown={key} />
      <p className={`leaf-read ${found ? 'is-found' : ''}`} role="status">{found ? 'Pest found' : touch ? 'Something is on this leaf. Tap it to look closer.' : 'Something is on this leaf. Move over it to look closer.'}</p>
    </div>
  );
}
