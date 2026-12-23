// The real sky over Amaravati, facing north, drawn as a long exposure.
// In a stereographic projection the daily path of every star is a true circle, so a trail is a
// single arc() call. Nothing runs between draws.
const RAD = Math.PI / 180;
const LAT = 16.46, LON = 80.51;
const AIM = 34; // how high the camera points, in degrees

// Blue-white to orange, by the star's measured colour.
const NIGHT = ['#9dbcff', '#b4cbff', '#cfdcff', '#eef1ff', '#fff6ea', '#ffe9cb', '#ffd9a8', '#ffc58a', '#ffb070', '#ff9d5c'];
const NEGATIVE = Array(10).fill('#10202e'); // dark stars on a pale plate

// Where the sky is right now: local sidereal time in degrees.
export function siderealDeg(ms = Date.now()) {
  const days = ms / 86400000 + 2440587.5 - 2451545;
  return (((280.46061837 + 360.98564736629 * days + LON) % 360) + 360) % 360;
}

function parse(text, limit) {
  const groups = new Map();
  for (let i = 0; i < text.length; i += 9) {
    const mag = parseInt(text.slice(i + 6, i + 8), 36) / 10 - 2;
    if (mag > limit) break;
    const tint = +text[i + 8], step = Math.min(11, Math.max(0, Math.round((mag + 1) * 1.7)));
    const key = step * 10 + tint;
    if (!groups.has(key)) groups.set(key, { mag: step / 1.7 - 1, tint, stars: [] });
    groups.get(key).stars.push({ ra: parseInt(text.slice(i, i + 3), 36) / 10, dec: parseInt(text.slice(i + 3, i + 6), 36) / 10 - 90, cy: 0, r: 0 });
  }
  return [...groups.values()];
}

export function createSky(canvas, text, { limit = 6, pole = () => 0.5 } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const groups = parse(text, limit);
  const sinP = Math.sin(LAT * RAD), cosP = Math.cos(LAT * RAD), sinA = Math.sin(AIM * RAD), cosA = Math.cos(AIM * RAD);
  let W = 0, H = 0, k = 1, x0 = 0, y0 = 0;

  // Fit the view to the canvas: the horizon sits on its bottom edge, the pole at the given share of its width.
  function resize() {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = box.width; H = box.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = W < 700 ? 70 : 104;
    k = Math.max(W * (1 + Math.abs(pole() - 0.5)), H * 1.05) / (4 * Math.tan((wide / 4) * RAD));
    x0 = W * pole(); y0 = H + 2 * k * Math.tan((-AIM / 2) * RAD);
    for (const g of groups) for (const s of g.stars) {
      const p = 90 - s.dec; // distance from the pole
      const top = y0 - 2 * k * Math.tan(((LAT + p - AIM) / 2) * RAD), low = y0 - 2 * k * Math.tan(((LAT - p - AIM) / 2) * RAD);
      s.cy = (top + low) / 2; s.r = Math.abs(top - low) / 2;
    }
  }

  function angle(s, sidereal) {
    const h = (sidereal - s.ra) * RAD, sinD = Math.sin(s.dec * RAD), cosD = Math.cos(s.dec * RAD);
    const up = sinD * sinP + cosD * cosP * Math.cos(h), north = sinD * cosP - cosD * sinP * Math.cos(h);
    const q = (2 * k) / (1 + north * cosA + up * sinA);
    return Math.atan2(y0 - (up * cosA - north * sinA) * q - s.cy, -cosD * Math.sin(h) * q);
  }

  // Trails from sidereal angle `from`, `turn` degrees long (the sky turns 15 degrees an hour).
  function draw(from, turn, negative = false) {
    const tints = negative ? NEGATIVE : NIGHT, to = from + Math.max(turn, 0.04);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    for (const g of groups) {
      ctx.strokeStyle = tints[g.tint];
      ctx.lineWidth = Math.max(0.55, 2.7 - g.mag * 0.42);
      ctx.globalAlpha = Math.min(1, Math.max(0.16, 1.05 - g.mag * 0.145));
      ctx.beginPath();
      for (const s of g.stars) {
        const a = angle(s, from), b = angle(s, to);
        ctx.moveTo(x0 + s.r * Math.cos(a), s.cy + s.r * Math.sin(a));
        ctx.arc(x0, s.cy, s.r, a, b, true);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  resize();
  return { resize, draw };
}
