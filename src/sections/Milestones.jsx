import { useEffect, useRef, useState } from 'react';
import SplitFlap from '../components/SplitFlap.jsx';
import ImageSlot from '../components/ImageSlot.jsx';
import { Section, Heading } from './common.jsx';
import { posts } from '../data/profile.js';

export const postId = (p) => `milestone-${`${p.kind} ${p.date}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

// Milestones on a departures board. The date and kind columns flip into place once, the first
// time the board is on screen; the text beside them is plain so it reads straight away.
export default function Milestones() {
  const board = useRef(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPlay(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const photos = posts.filter((p) => p.image);

  return (
    <Section id="milestones">
      <Heading id="milestones" index="03" soft="2023 to now, newest first.">Milestones.</Heading>

      <div ref={board} className="overflow-hidden rounded-2xl bg-[#0d0e10] p-3 text-[#f2f2ef] sm:p-5">
        <div className="hidden grid-cols-12 gap-4 px-2 pb-3 font-mono text-[11px] text-[#8b8d91] md:grid">
          <span className="col-span-2">When</span><span className="col-span-3">What</span><span className="col-span-7">Details</span>
        </div>
        <ol>
          {posts.map((p, i) => (
            <li key={postId(p)} id={postId(p)}
              className="grid scroll-mt-24 gap-2 border-t border-white/10 px-2 py-3.5 md:grid-cols-12 md:items-center md:gap-4">
              <span className="flex flex-wrap gap-2 text-[13px] sm:text-[15px] md:contents">
                <span className="md:col-span-2"><SplitFlap text={p.date} length={8} play={play} offset={i * 120} /></span>
                <span className="md:col-span-3"><SplitFlap text={p.kind} length={13} play={play} offset={i * 120 + 200} /></span>
              </span>
              <span className="text-[15px] leading-relaxed text-[#d9dad6] md:col-span-7">
                {p.text}
                {p.link && (
                  <> <a href={p.link.href} target="_blank" rel="noopener noreferrer" className="link-draw whitespace-nowrap font-semibold text-hot">{p.link.label}</a></>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {photos.map((p) => (
          <ImageSlot key={p.image.file} file={p.image.file} note={p.image.note} alt={p.image.note} ratio="4 / 3" className="border border-line" />
        ))}
      </div>
    </Section>
  );
}
