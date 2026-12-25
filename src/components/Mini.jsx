import { useEffect, useRef } from 'react';

// A small moving drawing for each project, showing what the thing does. Every one is a loop drawn from
// a clock (k runs 0 to 1), on the sky of one hour of the day. The picture is 640 by 400.
const W = 640, H = 400, TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (k, a, b) => { const t = cl((k - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const say = (g, t, x, y, s = 16, c = '#1c1a24', w = 560, a = 'left') => { g.font = `${w} ${s}px "Mona Sans Variable", sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
const card = (g, x, y, w, h, r = 10, c = '#fffaf2') => { g.save(); g.shadowColor = 'rgba(20,10,30,.3)'; g.shadowBlur = 26; g.shadowOffsetY = 14; box(g, x, y, w, h, r, c); g.restore(); };
const SKY = { dawn: ['#70587f', '#d99a8c', '#ffd0a0'], day: ['#2b6db8', '#7fb2de', '#dbe8ee'], gold: ['#45598f', '#cf9a86', '#ffb869'], dusk: ['#1a2350', '#6d5488', '#ef8a66'], night: ['#050817', '#101c42', '#2b3c6e'] };

const DRAW = {
  unibuddy: { sky: 'day', secs: 7, draw(g, k) {
    card(g, 90, 54, 460, 292); say(g, 'This week', 122, 92, 22, '#1c1a24', 640); const n = 30, on = part(k, 0.08, 0.72) * n;
    for (let i = 0; i < n; i++) { const c = i % 6, r = Math.floor(i / 6), here = i < on, miss = i === 8 || i === 21; box(g, 122 + c * 42, 124 + r * 38, 32, 28, 6, !here ? '#e8e0d4' : miss ? '#d9634a' : '#2f8f63'); }
    const p = cl(on / n) * 28 / 30; g.lineCap = 'round'; g.lineWidth = 18; g.strokeStyle = '#e8e0d4'; g.beginPath(); g.arc(462, 210, 52, 0, TAU); g.stroke(); g.strokeStyle = '#2f8f63'; g.beginPath(); g.arc(462, 210, 52, -TAU / 4, -TAU / 4 + TAU * p); g.stroke(); say(g, `${Math.round(p * 30)} of 30`, 462, 211, 17, '#1c1a24', 680, 'center'); say(g, 'example data', 462, 306, 14, '#6b6470', 450, 'center');
  } },
  'saladi-dev': { sky: 'night', secs: 8, draw(g, k) {
    const x = W / 2 + Math.sin(k * TAU) * 170, cards = () => { for (let i = 0; i < 7; i++) { g.save(); g.translate(56 + i * 88, 200 + Math.sin(k * TAU + i) * 10); g.rotate(Math.sin(i * 2.1) * 0.12); box(g, -36, -66, 72, 132, 8, ['#e8674a', '#f0b95b', '#7fb2de', '#c7e36a', '#f3ece0', '#a889d6', '#5fb592'][i]); g.restore(); } };
    cards(); g.save(); g.beginPath(); g.roundRect(x - 130, 158, 260, 84, 42); g.clip(); g.translate(x, 200); g.scale(1.32, 1.5); g.translate(-x, -200); g.fillStyle = '#0b1230'; g.fillRect(0, 0, W, H); cards(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - 130, 158, 260, 84, 42); g.stroke(); g.fillStyle = 'rgba(10,14,30,.3)'; g.fill(); say(g, 'Enter portfolio', x, 201, 22, '#fff', 620, 'center');
  } },
  magpie: { sky: 'dawn', secs: 6, draw(g, k) {
    card(g, 60, 56, 330, 74, 37); say(g, 'a link you copied', 98, 94, 20, '#5b5264', 480); const f = part(k, 0.12, 0.6), x = mix(330, 470, f), y = 92 + Math.sin(f * Math.PI) * -40 + f * 196;
    box(g, 392, 306, 170, 50, 12, '#33203c'); say(g, 'Downloads', 477, 332, 18, '#ffe6cc', 600, 'center');
    g.save(); g.translate(x, y); g.rotate(Math.sin(k * TAU * 3) * 0.06 + f * 0.24); const a = 1 - part(k, 0.62, 0.7); g.globalAlpha = a; box(g, -24, 16, 56, 42, 5, '#e8674a'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-4, 28); g.lineTo(14, 37); g.lineTo(-4, 46); g.fill();
    const flap = Math.sin(k * TAU * 9) * 26; g.fillStyle = '#17131f'; g.beginPath(); g.ellipse(0, 0, 34, 15, 0.1, 0, TAU); g.fill(); g.beginPath(); g.arc(32, -9, 11, 0, TAU); g.fill(); g.beginPath(); g.moveTo(41, -12); g.lineTo(58, -7); g.lineTo(41, -4); g.fill(); g.beginPath(); g.moveTo(-28, -2); g.lineTo(-84, 14); g.lineTo(-30, 9); g.fill(); g.fillStyle = '#f7f2ea'; g.beginPath(); g.ellipse(4, 6, 20, 8, 0.1, 0, TAU); g.fill(); g.fillStyle = '#23315c'; g.beginPath(); g.moveTo(-16, -6); g.quadraticCurveTo(-24, -34 - flap, -50, -42 - flap); g.quadraticCurveTo(-4, -30 - flap * 0.6, 14, -6); g.fill(); g.restore();
    const got = part(k, 0.6, 0.72); if (got) { g.globalAlpha = got * (1 - part(k, 0.94, 1)); box(g, 450, 256 + (1 - got) * -16, 54, 42, 5, '#e8674a'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(470, 268 + (1 - got) * -16); g.lineTo(488, 277 + (1 - got) * -16); g.lineTo(470, 286 + (1 - got) * -16); g.fill(); g.globalAlpha = 1; }
  } },
  'care-qsearch': { sky: 'dusk', secs: 9, draw(g, k) { // real Grover search over 16 records, one marked
    const N = 16, th = Math.asin(1 / Math.sqrt(N)), turns = 3, raw = k * (turns + 1.4), j = Math.min(turns, Math.floor(raw)), e = j < turns ? part(raw - j, 0.2, 0.9) : 0, amp = (m) => { const a = (2 * m + 1) * th; return [Math.sin(a) ** 2, Math.cos(a) ** 2 / (N - 1)]; }, [w0, o0] = amp(j), [w1, o1] = amp(j + 1), win = mix(w0, w1, e), rest = mix(o0, o1, e);
    for (let i = 0; i < N; i++) { const p = i === 10 ? win : rest, h = 14 + p * 250; box(g, 66 + i * 32, 330 - h, 22, h, 5, i === 10 ? '#ffd08a' : 'rgba(255,255,255,.55)'); }
    say(g, `Step ${Math.min(turns, j + (e > 0.5 ? 1 : 0))}: the right record is found ${Math.round(win * 100)}% of the time`, 66, 60, 19, '#fff', 560);
  } },
  'sentiment-analysis': { sky: 'gold', secs: 8, draw(g, k) {
    const f = part(k, 0.06, 0.62), runs = [['LSTM', 0.86, '#fff'], ['GRU', 0.8, '#ffe0a8'], ['BiLSTM', 0.74, '#ffc9b8'], ['RNN', 0.46, '#c9d4ff']]; g.lineCap = 'round'; g.lineWidth = 5;
    runs.forEach(([name, top, c], r) => { g.strokeStyle = c; g.beginPath(); let x = 0, y = 0; for (let i = 0; i <= 60 * f; i++) { const u = i / 60; x = 60 + u * 440; y = 340 - top * 290 * (1 - Math.exp(-u * (4.6 - r * 0.5))) - Math.sin(u * 30 + r * 2) * 5 * (1 - u); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); if (f > 0.03) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); say(g, name, x + 18, y + 1, 18, c, 640); } }); say(g, 'learning curves, drawn to show the order', 60, 368, 15, 'rgba(255,255,255,.95)', 500);
  } },
  'spam-detector': { sky: 'day', secs: 8, draw(g, k) {
    const M = [['See you at 5', 0], ['You WON a prize!!!', 1], ['Notes from class', 0], ['Claim cash NOW', 1], ['Amma called', 0]]; box(g, 52, 292, 240, 74, 12, 'rgba(255,255,255,.3)'); box(g, 348, 292, 240, 74, 12, 'rgba(110,20,20,.34)'); say(g, 'Inbox', 172, 330, 20, '#fff', 640, 'center'); say(g, 'Spam', 468, 330, 20, '#fff', 640, 'center');
    M.forEach(([t, bad], i) => { const f = cl(k * 1.35 - i * 0.2, 0, 0.4) / 0.4; if (f <= 0 || f >= 1) return; const drop = part(f, 0, 0.45), go = part(f, 0.55, 1), x = 320 + (bad ? 1 : -1) * go * 148, y = mix(-40, 150, drop) + go * 160; g.globalAlpha = 1 - part(f, 0.93, 1); card(g, x - 130, y - 28, 260, 56, 28, f < 0.5 ? '#fffaf2' : bad ? '#f6c3b4' : '#cfeeda'); say(g, t, x, y + 1, 19, '#1c1a24', 560, 'center'); g.globalAlpha = 1; });
  } },
  'phone-tidy': { sky: 'dawn', secs: 7, draw(g, k) {
    card(g, 96, 34, 176, 332, 28, '#1b1626'); box(g, 106, 46, 156, 308, 18, '#fff4e6'); g.save(); g.shadowColor = 'rgba(20,10,30,.3)'; g.shadowBlur = 22; g.shadowOffsetY = 12; g.fillStyle = '#2c3a6b'; g.beginPath(); g.moveTo(410, 110); g.lineTo(520, 110); g.lineTo(560, 150); g.lineTo(560, 330); g.lineTo(410, 330); g.fill(); g.restore(); for (let i = 0; i < 5; i++) box(g, 428 + i * 20, 122, 12, 34, 3, '#e8c06a'); say(g, 'memory card', 485, 306, 16, '#fff', 560, 'center');
    const C = ['#e8674a', '#f0b95b', '#5fb592', '#7fb2de', '#a889d6']; for (let i = 0; i < 15; i++) { const c = i % 3, r = Math.floor(i / 3), f = part(k, 0.08 + i * 0.042, 0.24 + i * 0.042), hx = 118 + c * 46, hy = 64 + r * 46, tx = 430 + (i % 5) * 23, ty = 180 + Math.floor(i / 5) * 32; const s = mix(38, 18, f); box(g, mix(hx, tx, f), mix(hy, ty, f) - Math.sin(f * Math.PI) * 90, s, s, mix(8, 4, f), C[i % 5]); }
    const free = part(k, 0.1, 0.8); box(g, 118, 318, 132, 14, 7, '#e4d6c6'); box(g, 118, 318, mix(126, 22, free), 14, 7, free > 0.6 ? '#2f8f63' : '#d9634a');
  } },
  'invoice-generator': { sky: 'gold', secs: 7, draw(g, k) {
    const f = part(k, 0.04, 0.7), h = 40 + f * 290; g.save(); g.beginPath(); g.rect(0, 52, W, H); g.clip(); const y = 52 + h - 330; g.save(); g.shadowColor = 'rgba(20,10,30,.3)'; g.shadowBlur = 22; box(g, 180, y, 280, 330, 4, '#fffdf7'); g.restore(); say(g, 'Invoice', 206, y + 36, 24, '#1c1a24', 680); [['Notebook x 4', 200], ['Pen x 10', 100], ['File x 5', 150], ['Stapler x 1', 50]].forEach(([t, v], i) => { say(g, t, 206, y + 84 + i * 32, 16, '#4a4452', 460); say(g, `₹${v}`, 434, y + 84 + i * 32, 16, '#1c1a24', 560, 'right'); }); g.fillStyle = '#d8cfc0'; g.fillRect(206, y + 206, 228, 2); say(g, 'GST 18%', 206, y + 230, 16, '#4a4452', 460); say(g, '₹90', 434, y + 230, 16, '#1c1a24', 560, 'right'); say(g, 'Total', 206, y + 272, 22, '#1c1a24', 680); say(g, '₹590', 434, y + 272, 22, '#a8401a', 700, 'right'); say(g, 'example bill', 206, y + 306, 13, '#6b6470', 450); g.restore(); box(g, 140, 26, 360, 38, 12, '#2b2233'); box(g, 164, 50, 312, 6, 3, '#0f0b14'); g.fillStyle = f > 0 && f < 1 ? '#8fe0a8' : '#6d6476'; g.beginPath(); g.arc(476, 42, 4, 0, TAU); g.fill();
  } },
};
export const hasMini = (id) => id in DRAW;

export default function Mini({ id, name }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'), m = DRAW[id], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, s = Math.min(2, devicePixelRatio || 1); let raf = 0, start = 0; c.width = W * s; c.height = H * s;
    const paint = (k) => { g.setTransform(s, 0, 0, s, 0, 0); const sky = g.createLinearGradient(0, 0, 0, H); SKY[m.sky].forEach((x, i) => sky.addColorStop(i / 2, x)); g.fillStyle = sky; g.fillRect(0, 0, W, H); m.draw(g, k); };
    paint(0.8); document.fonts?.ready.then(() => !raf && paint(0.8)); if (calm) return undefined;
    const tick = (t) => { start = start || t; paint(((t - start) / 1000 / m.secs) % 1); raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); raf = 0; if (e.isIntersecting) raf = requestAnimationFrame(tick); }, { threshold: 0.2 }); io.observe(c);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [id]);
  return <canvas ref={ref} className="mini" role="img" aria-label={`Drawing of what ${name} does`} />;
}
