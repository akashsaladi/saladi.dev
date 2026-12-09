import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pin, Share, Check, ArrowUpRight } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import ImageSlot from '../components/ImageSlot.jsx';
import { slug } from '../components/Palette.jsx';
import { profile, posts } from '../data/profile.js';

export const postId = (p) => slug(`${p.kind} ${p.date}`);

// Share a post: the phone's share sheet where there is one, otherwise copy its link.
function ShareButton({ id, text }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    const url = `${location.origin}/#${id}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: profile.name, text, url });
      else { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 1600); }
    } catch { /* cancelled */ }
  };
  return (
    <button type="button" onClick={share} aria-label={done ? 'Link copied' : 'Share this post'}
      className="group -ml-2 flex cursor-pointer items-center gap-1.5 rounded-full p-2 text-[13px] text-muted transition-colors hover:text-hot">
      <span className="grid place-items-center rounded-full transition-colors group-hover:bg-hot-soft">
        {done ? <Check className="h-[18px] w-[18px]" /> : <Share className="h-[18px] w-[18px]" />}
      </span>
      <span aria-live="polite">{done ? 'Link copied' : 'Share'}</span>
    </button>
  );
}

export function Post({ post, pinned = false, index = 0 }) {
  const reduce = useReducedMotion();
  const id = postId(post);
  return (
    <motion.article id={id} aria-labelledby={`${id}-t`}
      initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index, 3) * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
      className="flex scroll-mt-[120px] gap-3 border-b border-line px-4 pt-3 transition-colors hover:bg-surface/60 target:bg-hot-soft">
      <Avatar size={40} />
      <div className="min-w-0 flex-1">
        {pinned && (
          <p className="mb-0.5 flex items-center gap-1 text-[13px] font-bold text-muted"><Pin className="h-3.5 w-3.5" aria-hidden="true" />Pinned</p>
        )}
        <header className="flex items-center gap-1 text-[15px]">
          <span className="truncate font-bold">{profile.name}</span>
          <span className="truncate text-muted">@{profile.handle}</span>
          <span className="text-muted" aria-hidden="true">·</span>
          <time className="shrink-0 text-muted">{post.date}</time>
          <span className="ml-auto shrink-0 rounded-full bg-hot-soft px-2 py-0.5 font-mono text-[11px] text-hot">{post.kind}</span>
        </header>
        <p id={`${id}-t`} className="mt-0.5 text-[15px] leading-relaxed">{post.text}</p>
        {post.image && (
          <ImageSlot file={post.image.file} note={post.image.note} alt={post.image.note} className="mt-3 border border-line" />
        )}
        {post.link && (
          <a href={post.link.href} target="_blank" rel="noopener noreferrer"
            className="mt-3 flex items-center justify-between rounded-2xl border border-line px-4 py-3 text-[15px] transition-colors hover:bg-raised">
            <span><span className="block text-[13px] text-muted">{new URL(post.link.href).hostname}</span>{post.link.label}</span>
            <ArrowUpRight className="h-5 w-5 text-muted" aria-hidden="true" />
          </a>
        )}
        <div className="py-1"><ShareButton id={id} text={post.text} /></div>
      </div>
    </motion.article>
  );
}

export default function Posts() {
  return (
    <div>
      <h2 className="sr-only">Posts</h2>
      {posts.map((p, i) => <Post key={postId(p)} post={p} pinned={i === 0} index={i} />)}
      <p className="px-4 py-8 text-center text-[13px] text-muted">That’s everything since 2023. More soon.</p>
    </div>
  );
}
