import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Mail, AtSign, Copy, Check, Send, X } from 'lucide-react';
import { profile } from '../data/profile.js';

// The same mail picker as the first site: any mailto: link (or anything that calls
// useMail().open) shows Gmail, Outlook, copy, or the default app. If nothing is picked
// within 3 seconds Gmail opens in a new tab. Browsers only let a page open a tab for a few
// seconds after a click, so the wait stays short.
const WAIT = 3000;
const Ctx = createContext({ open: () => {} });
export const useMail = () => useContext(Ctx);

const links = (addr) => {
  const to = encodeURIComponent(addr);
  return {
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`,
    outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${to}`,
    app: `mailto:${addr}`,
  };
};

function Picker({ anchor, addr, onClose }) {
  const box = useRef(null);
  const gmailRef = useRef(null);
  const [pos, setPos] = useState(null);
  const [left, setLeft] = useState(WAIT);
  const [state, setState] = useState('counting'); // counting | paused | stopped | blocked
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const href = links(addr);
  const started = useRef(performance.now());
  const spent = useRef(0);

  // Sit just above the anchor, or below it if there's no room. Phones get a bottom sheet.
  useLayoutEffect(() => {
    if (innerWidth <= 560) return setPos(null);
    const bw = box.current.offsetWidth, bh = box.current.offsetHeight;
    // Opened from the keyboard palette (no button to sit next to): centre it.
    if (!anchor?.getBoundingClientRect) return setPos({ left: (innerWidth - bw) / 2, top: (innerHeight - bh) / 2 });
    const r = anchor.getBoundingClientRect();
    setPos({
      left: Math.max(16, Math.min(innerWidth - bw - 16, r.right - bw)),
      top: r.top - bh - 12 >= 16 ? r.top - bh - 12 : Math.min(innerHeight - bh - 16, r.bottom + 12),
    });
  }, [anchor]);

  // The countdown. Pausing keeps the time already spent.
  useEffect(() => {
    if (state !== 'counting') return;
    started.current = performance.now();
    let raf;
    const tick = () => {
      const remaining = WAIT - spent.current - (performance.now() - started.current);
      if (remaining <= 0) {
        const allowed = !navigator.userActivation || navigator.userActivation.isActive;
        const w = allowed ? window.open(href.gmail, '_blank', 'noopener') : null;
        // window.open with noopener returns null even when it worked, so trust the activation check.
        if (allowed) return onClose(false);
        setState('blocked');
        gmailRef.current?.focus({ preventScroll: true });
        return w;
      }
      setLeft(remaining);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); spent.current += performance.now() - started.current; };
  }, [state, href.gmail, onClose]);

  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(true); } };
    addEventListener('keydown', key, true);
    gmailRef.current?.focus({ preventScroll: true });
    return () => removeEventListener('keydown', key, true);
  }, [onClose]);

  const stop = () => setState((s) => (s === 'counting' || s === 'paused' ? 'stopped' : s));
  const copy = async () => {
    stop();
    try { await navigator.clipboard.writeText(addr); } catch {
      const t = document.createElement('textarea'); t.value = addr; document.body.append(t); t.select();
      document.execCommand('copy'); t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const opt = 'flex w-full min-w-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-[14px] border px-3 py-2.5 text-left text-[14.5px] font-medium transition-[background,color,border-color,transform] duration-200 hover:translate-x-[3px] hover:border-hot hover:bg-hot hover:text-on-hot focus-visible:translate-x-[3px] focus-visible:border-hot focus-visible:bg-hot focus-visible:text-on-hot focus-visible:outline-none';
  const sub = 'ml-auto min-w-0 truncate font-mono text-[11px] tracking-wide opacity-65';
  const secs = Math.max(1, Math.ceil(left / 1000));
  const foot = {
    counting: <>Opening Gmail in <b>{secs}</b>s</>,
    paused: 'Paused while you choose',
    stopped: 'Pick one when you’re ready.',
    blocked: 'Tap Gmail to start writing.',
  }[state];

  return createPortal(
    <>
      <div className="fixed inset-0 z-50" onClick={() => onClose(true)} />
      <motion.div ref={box} role="dialog" aria-modal="true" aria-label={`Choose how to email ${addr}`}
        initial={reduce ? false : { opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? undefined : { opacity: 0, y: 6, scale: 0.98 }} transition={{ duration: 0.24, ease: [0.2, 0.7, 0.2, 1] }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setState((s) => (s === 'counting' ? 'paused' : s))}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setState((s) => (s === 'paused' ? 'counting' : s))}
        style={pos ? { left: pos.left, top: pos.top } : undefined}
        className={`fixed z-[51] overflow-hidden rounded-[22px] border border-line bg-bg/90 p-4 text-ink shadow-[0_24px_60px_-20px_rgba(0,0,0,.55)] backdrop-blur-xl ${
          pos ? 'w-[340px]' : 'inset-x-4 bottom-4'} ${pos === null && innerWidth > 560 ? 'invisible' : ''}`}>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <span className="font-serif text-[22px] italic leading-tight">Write to me with…</span>
          <button type="button" onClick={() => onClose(true)} aria-label="Close" className="cursor-pointer rounded-lg p-1 text-muted hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-1.5">
          <a ref={gmailRef} href={href.gmail} target="_blank" rel="noopener noreferrer" onClick={() => onClose(false)}
            className={`${opt} ${state === 'blocked' ? 'animate-pulse border-hot bg-hot text-on-hot' : 'border-ink bg-ink text-bg'}`}>
            <Mail className="h-[17px] w-[17px] shrink-0" />{state === 'blocked' ? 'Tap to open Gmail' : 'Gmail'}<span className={sub}>web</span>
          </a>
          <a href={href.outlook} target="_blank" rel="noopener noreferrer" onClick={() => onClose(false)} className={`${opt} border-line bg-raised/50`}>
            <AtSign className="h-[17px] w-[17px] shrink-0" />Outlook<span className={sub}>web</span>
          </a>
          <button type="button" onClick={copy} className={`${opt} border-line bg-raised/50`}>
            {copied ? <Check className="h-[17px] w-[17px] shrink-0" /> : <Copy className="h-[17px] w-[17px] shrink-0" />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span><span className={sub}>{addr}</span>
          </button>
          <button type="button" onClick={() => { onClose(false); location.href = href.app; }} className={`${opt} border-line bg-raised/50`}>
            <Send className="h-[17px] w-[17px] shrink-0" />Default mail app
          </button>
        </div>
        <p className="mt-3 font-mono text-[11.5px] tracking-wide text-muted">{foot}</p>
        {state === 'counting' || state === 'paused' ? (
          <span aria-hidden="true" className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-hot" style={{ transform: `scaleX(${left / WAIT})` }} />
        ) : null}
      </motion.div>
    </>,
    document.body,
  );
}

export function MailProvider({ children }) {
  const [menu, setMenu] = useState(null); // { anchor, addr }
  const anchorRef = useRef(null);
  const open = useCallback((anchor, addr = profile.email) => { anchorRef.current = anchor; setMenu({ anchor, addr }); }, []);
  const close = useCallback((restore) => {
    setMenu(null);
    if (restore) anchorRef.current?.focus?.({ preventScroll: true });
  }, []);

  // Any plain mailto: link on the page opens the picker instead of the OS default.
  useEffect(() => {
    const click = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href^="mailto:"]');
      if (!a || a.dataset.plain !== undefined) return;
      e.preventDefault();
      open(a, decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]));
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [open]);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <AnimatePresence>{menu && <Picker key="mail" anchor={menu.anchor} addr={menu.addr} onClose={close} />}</AnimatePresence>
    </Ctx.Provider>
  );
}
