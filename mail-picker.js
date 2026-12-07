// Clicking any mailto: link opens a small picker: Gmail, Outlook, copy the address,
// or your default mail app. If nothing is picked within 3 seconds Gmail opens in a new tab.
// Uses the page's own colour tokens (--bg, --ink, --muted, --hot, --on-hot).
(() => {
  // Browsers only allow opening a tab without a fresh click for ~5s after the last one,
  // so the countdown stays well inside that.
  const WAIT = 3000;
  const css = `
  .mp-back { position:fixed; inset:0; z-index:50; }
  .mp { position:fixed; z-index:51; width:min(340px, calc(100vw - 32px)); padding:16px; border-radius:22px;
        background:color-mix(in srgb, var(--bg) 88%, transparent); color:var(--ink);
        border:1px solid color-mix(in srgb, var(--ink) 14%, transparent);
        -webkit-backdrop-filter:blur(18px) saturate(1.3); backdrop-filter:blur(18px) saturate(1.3);
        box-shadow:0 24px 60px -20px rgba(0,0,0,.55); font-family:Geist, system-ui, sans-serif; overflow:hidden; }
  .mp-head { display:flex; justify-content:space-between; align-items:baseline; gap:12px; margin-bottom:12px; }
  .mp-title { font-family:"Instrument Serif", Georgia, serif; font-style:italic; font-size:22px; line-height:1.1; }
  .mp-x { border:0; background:none; color:var(--muted); font-size:20px; line-height:1; cursor:pointer; padding:2px 4px; border-radius:8px; }
  .mp-x:hover, .mp-x:focus-visible { color:var(--ink); outline:none; }
  .mp-list { display:grid; gap:6px; }
  .mp-opt { display:flex; align-items:center; gap:10px; width:100%; padding:11px 12px; border-radius:14px; cursor:pointer;
            border:1px solid color-mix(in srgb, var(--ink) 10%, transparent); background:color-mix(in srgb, var(--ink) 4%, transparent);
            color:var(--ink); font:500 14.5px Geist, system-ui, sans-serif; text-align:left; text-decoration:none;
            transition:background .2s, color .2s, border-color .2s, transform .2s cubic-bezier(.34,1.5,.55,1); }
  .mp-opt:hover, .mp-opt:focus-visible { background:var(--hot); color:var(--on-hot); border-color:var(--hot); outline:none; transform:translateX(3px); }
  .mp-opt svg { width:17px; height:17px; flex:none; }
  .mp-opt { white-space:nowrap; min-width:0; }
  .mp-opt .mp-sub { margin-left:auto; min-width:0; overflow:hidden; text-overflow:ellipsis; font:500 11px "Geist Mono", ui-monospace, monospace; letter-spacing:.04em; opacity:.65; }
  .mp-opt.mp-default { background:var(--ink); color:var(--bg); border-color:var(--ink); }
  .mp-opt.mp-default:hover, .mp-opt.mp-default:focus-visible { background:var(--hot); color:var(--on-hot); border-color:var(--hot); }
  .mp-foot { margin-top:12px; font:500 11.5px "Geist Mono", ui-monospace, monospace; letter-spacing:.03em; color:var(--muted); }
  .mp-opt.mp-default.mp-nudge { background:var(--hot); color:var(--on-hot); border-color:var(--hot);
                                animation:mp-nudge 1.2s ease-in-out infinite; }
  @keyframes mp-nudge { 0%, 100% { box-shadow:0 0 0 0 color-mix(in srgb, var(--hot) 55%, transparent); }
                        50% { box-shadow:0 0 0 6px color-mix(in srgb, var(--hot) 0%, transparent); } }
  .mp-bar { position:absolute; left:0; bottom:0; height:3px; width:100%; background:var(--hot); transform-origin:0 50%; }
  @media (max-width:560px) { .mp { left:16px !important; right:16px; top:auto !important; bottom:16px; width:auto; } }`;

  const ICONS = {
    gmail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/></svg>',
    outlook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><circle cx="9" cy="12" r="3.2"/><path d="M14.5 9h4M14.5 12h4M14.5 15h4" stroke-linecap="round"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></svg>',
    app: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>',
  };

  let open = null;   // { box, back, bar, anim, link, tick }

  function close(restoreFocus = true) {
    if (!open) return;
    const o = open; open = null;
    o.anim.cancel(); cancelAnimationFrame(o.tick);
    o.back.remove(); o.box.remove();
    removeEventListener('keydown', onKey, true);
    if (restoreFocus) o.link.focus({ preventScroll: true });
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  }
  const mailApp = (href) => { close(false); location.href = href; };

  function show(link) {
    close(false);
    if (!document.getElementById('mp-style')) {
      const s = document.createElement('style'); s.id = 'mp-style'; s.textContent = css; document.head.appendChild(s);
    }
    const href = link.getAttribute('href'), addr = decodeURIComponent(href.slice(7).split('?')[0]);
    const to = encodeURIComponent(addr);
    const back = document.createElement('div'); back.className = 'mp-back';
    const box = document.createElement('div'); box.className = 'mp';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Choose how to email ' + addr);
    box.innerHTML = `
      <div class="mp-head"><span class="mp-title">Write to me with…</span><button class="mp-x" type="button" aria-label="Close">×</button></div>
      <div class="mp-list">
        <a class="mp-opt mp-default" data-web data-gmail href="https://mail.google.com/mail/?view=cm&fs=1&to=${to}">${ICONS.gmail}<span class="mp-gl">Gmail</span><span class="mp-sub">web</span></a>
        <a class="mp-opt" data-web href="https://outlook.live.com/mail/0/deeplink/compose?to=${to}">${ICONS.outlook}Outlook<span class="mp-sub">web</span></a>
        <button class="mp-opt" type="button" data-copy>${ICONS.copy}<span class="mp-copy-l">Copy address</span><span class="mp-sub">${addr}</span></button>
        <button class="mp-opt" type="button" data-app>${ICONS.app}Default mail app</button>
      </div>
      <p class="mp-foot" aria-live="off">Opening Gmail in <b class="mp-n">3</b>s</p>
      <span class="mp-bar" aria-hidden="true"></span>`;
    document.body.append(back, box);

    // Sit just above the link (or below it if there's no room). Phones get a bottom sheet from CSS.
    const r = link.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight;
    const left = Math.max(16, Math.min(innerWidth - bw - 16, r.right - bw));
    const top = r.top - bh - 12 >= 16 ? r.top - bh - 12 : Math.min(innerHeight - bh - 16, r.bottom + 12);
    box.style.left = left + 'px'; box.style.top = top + 'px';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      box.animate([{ opacity: 0, transform: 'translateY(8px) scale(.97)' }, { opacity: 1, transform: 'none' }],
                  { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });

    // The countdown is the bar's animation: pause it while the pointer is on the picker.
    const bar = box.querySelector('.mp-bar'), foot = box.querySelector('.mp-foot');
    let n = box.querySelector('.mp-n');
    const anim = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: WAIT, easing: 'linear', fill: 'forwards' });
    const gmail = box.querySelector('[data-gmail]');
    anim.onfinish = () => {
      // Open Gmail in a new tab. If the browser blocks it (the click was too long ago, e.g. after
      // pausing on hover, or Safari's ~1s window), ask for one tap on the Gmail button instead.
      const active = !navigator.userActivation || navigator.userActivation.isActive;
      const w = active ? window.open(gmail.href, '_blank') : null;
      if (w) { w.opener = null; return close(false); }
      stop('Tap Gmail to start writing.');
      gmail.querySelector('.mp-gl').textContent = 'Tap to open Gmail';
      gmail.classList.add('mp-nudge'); gmail.focus({ preventScroll: true });
    };
    open = { box, back, bar, anim, link, tick: 0 };
    const tick = () => {
      if (!open || open.anim !== anim) return;
      cancelAnimationFrame(open.tick);
      if (anim.playState !== 'running' && anim.currentTime) return;
      n.textContent = Math.max(1, Math.ceil((WAIT - (anim.currentTime || 0)) / 1000));
      open.tick = requestAnimationFrame(tick);
    };
    tick();
    const stop = (msg) => { anim.pause(); anim.onfinish = null; foot.textContent = msg; bar.style.opacity = 0; };
    const label = foot.innerHTML;
    box.addEventListener('pointerenter', () => { if (anim.onfinish) { anim.pause(); foot.textContent = 'Paused while you choose'; } });
    box.addEventListener('pointerleave', () => {
      if (!anim.onfinish) return;
      foot.innerHTML = label; n = foot.querySelector('.mp-n'); anim.play(); tick();
    });

    back.addEventListener('pointerdown', () => close());
    box.querySelector('.mp-x').addEventListener('click', () => close());
    box.querySelector('[data-app]').addEventListener('click', () => mailApp(href));
    box.querySelectorAll('[data-web]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); window.open(a.href, '_blank', 'noopener,noreferrer'); close();
    }));
    box.querySelector('[data-copy]').addEventListener('click', async () => {
      const label = box.querySelector('.mp-copy-l');
      try {
        await navigator.clipboard.writeText(addr);
        label.textContent = 'Copied!'; stop('Address copied. Paste it into any mail app.');
      } catch (e) {
        label.textContent = 'Press Ctrl+C'; stop('Address selected. Copy it with Ctrl+C.');
        getSelection().selectAllChildren(box.querySelector('[data-copy] .mp-sub'));
      }
    });
    addEventListener('keydown', onKey, true);
    box.querySelector('.mp-opt').focus({ preventScroll: true });
  }

  // Other scripts (the command palette) can open the picker for a mailto link on the page.
  window.saladiMail = show;

  // Capture phase, so pages with their own link handlers never see mailto clicks.
  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.closest('.mp')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    show(a);
  }, true);
})();
