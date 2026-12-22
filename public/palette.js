// Command palette for every saladi.dev page: Ctrl+K (or Cmd+K) opens a search box
// that jumps anywhere on the site. Uses the page's own colour tokens.
(() => {
  const css = `
  .cp-back { position:fixed; inset:0; z-index:60; background:color-mix(in srgb, var(--bg) 55%, transparent);
             -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); }
  .cp { position:fixed; z-index:61; left:50%; top:min(18vh, 140px); transform:translateX(-50%);
        width:min(560px, calc(100vw - 32px)); border-radius:24px; overflow:hidden;
        background:var(--bg); color:var(--ink);
        border:1px solid color-mix(in srgb, var(--ink) 14%, transparent);
        box-shadow:0 30px 80px -24px rgba(0,0,0,.6); font-family:Geist, system-ui, sans-serif; }
  .cp-field { display:flex; align-items:center; gap:12px; padding:16px 18px;
              border-bottom:1px solid color-mix(in srgb, var(--ink) 10%, transparent); }
  .cp-field svg { width:18px; height:18px; color:var(--muted); flex:none; }
  .cp-input { flex:1; min-width:0; border:0; outline:none; background:none; color:var(--ink);
              font:500 17px Geist, system-ui, sans-serif; }
  .cp-input::placeholder { color:var(--muted); }
  .cp-esc { font:500 11px "Geist Mono", ui-monospace, monospace; color:var(--muted); padding:4px 7px; border-radius:7px;
            border:1px solid color-mix(in srgb, var(--ink) 14%, transparent); background:none; cursor:pointer; }
  .cp-esc:hover, .cp-esc:focus-visible { color:var(--ink); outline:none; }
  .cp-list { max-height:min(52vh, 420px); overflow-y:auto; padding:8px; overscroll-behavior:contain; }
  .cp-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
  .cp-empty { padding:22px 12px; text-align:center; color:var(--muted); font-size:14px; }
  .cp-group { padding:10px 10px 6px; font:500 11px "Geist Mono", ui-monospace, monospace; letter-spacing:.12em;
              text-transform:uppercase; color:var(--muted); }
  .cp-item { display:flex; align-items:center; gap:12px; width:100%; padding:11px 12px; border:0; border-radius:14px;
             background:none; color:var(--ink); font:500 15px Geist, system-ui, sans-serif; text-align:left; cursor:pointer; }
  .cp-item.on { background:color-mix(in srgb, var(--ink) 8%, transparent); }
  .cp-item.on .cp-ico { background:var(--hot); color:var(--on-hot); }
  .cp-ico { display:grid; place-items:center; width:32px; height:32px; border-radius:10px; flex:none;
            background:color-mix(in srgb, var(--ink) 7%, transparent); }
  .cp-ico svg { width:16px; height:16px; }
  .cp-wrap { display:inline-flex; align-items:center; gap:10px; }
  .cp-open { display:inline-flex; align-items:center; gap:7px; height:28px; padding:0 11px; border-radius:999px; cursor:pointer;
             border:1px solid color-mix(in srgb, var(--ink) 16%, transparent); background:color-mix(in srgb, var(--bg) 60%, transparent);
             color:var(--ink); font:500 11.5px "Geist Mono", ui-monospace, monospace; letter-spacing:.02em;
             -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); -webkit-tap-highlight-color:transparent;
             transition:background .2s, color .2s, border-color .2s; }
  .cp-open svg { width:13px; height:13px; }
  .cp-open:hover, .cp-open:focus-visible { background:var(--hot); color:var(--on-hot); border-color:var(--hot); outline:none; }
  @media (hover:none) { .cp-open { width:28px; padding:0; justify-content:center; } .cp-open .cp-keys { display:none; } }
  .cp-label mark { background:none; color:var(--hot); font-weight:700; }
  .cp-hint { margin-left:auto; font:500 12px "Geist Mono", ui-monospace, monospace; color:var(--muted); white-space:nowrap; }`;

  const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${extra}>${d}</svg>`;
  const go = (url) => () => { location.href = url; };
  const tab = (url) => () => { window.open(url, '_blank', 'noopener,noreferrer'); };
  const isLight = () => document.documentElement.dataset.theme === 'light';
  const here = (path) => location.pathname.replace(/\/$/, '') === path.replace(/\/$/, '');
  // Email goes through the mail picker (Gmail, Outlook, copy, mail app), anchored to the page's own
  // email link. Pages without the picker fall back to a plain mailto.
  const email = () => {
    const link = document.querySelector('a[href^="mailto:"]');
    if (link && window.saladiMail) window.saladiMail(link);
    else location.href = 'mailto:akash@saladi.dev';
  };

  // Every command: group, label, hint, icon, run. `when` hides one that makes no sense on this page.
  const COMMANDS = [
    { group: 'Pages', label: 'Home', hint: 'saladi.dev', run: go('/'), when: () => !here('/'),
      icon: I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>') },
    { group: 'Pages', label: 'Portfolio', hint: '/portfolio', run: go('/portfolio'), keys: 'projects work research events enter',
      icon: I('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>') },
    { group: 'Pages', label: 'Certifications', hint: '/certifications', run: go('/certifications'), when: () => !here('/certifications'),
      icon: I('<circle cx="12" cy="9" r="6"/><path d="m8.5 13.5-1.5 7 5-3 5 3-1.5-7"/>') },
    { group: 'Pages', label: 'Resume', hint: 'PDF, new tab', run: tab('/resume'), keys: 'cv',
      icon: I('<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>') },

    { group: 'Contact', label: 'Email me', hint: 'akash@saladi.dev', run: email, keys: 'mail gmail contact hire',
      icon: I('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/>') },

    { group: 'Social', label: 'GitHub', hint: '@akashsaladi', run: tab('https://github.com/akashsaladi'), keys: 'code repos',
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57l-.02-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3"/></svg>' },
    { group: 'Social', label: 'LinkedIn', hint: 'in/akashsaladi', run: tab('https://www.linkedin.com/in/akashsaladi'), keys: 'work jobs',
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>' },
    { group: 'Social', label: 'X', hint: '@akash_saladi', run: tab('https://x.com/akash_saladi'), keys: 'twitter',
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z"/></svg>' },
    { group: 'Social', label: 'Instagram', hint: '@akashsaladi', run: tab('https://www.instagram.com/akashsaladi'), keys: 'insta photos',
      icon: I('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/>') },

    // Clicks the page's own theme toggle, so the saved choice and the reveal animation stay the same.
    { group: 'Settings', id: 'theme', get label() { return `Switch to ${isLight() ? 'dark' : 'light'} theme`; },
      hint: 'theme', keys: 'mode colour color dark light', when: () => !!document.getElementById('theme'),
      run: () => document.getElementById('theme').click(),
      get icon() { return isLight()
        ? I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>')
        : I('<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'); } },
  ];

  let ui = null;   // { back, box, input, list, from }

  // Letters of the query in order, anywhere in the text ("crt" finds "Certifications").
  // Returns the matched positions, or null. Earlier, tighter matches score higher.
  function match(query, text) {
    const t = text.toLowerCase(), pos = [];
    let from = 0;
    for (const ch of query) {
      const i = t.indexOf(ch, from);
      if (i < 0) return null;
      pos.push(i); from = i + 1;
    }
    return pos;
  }
  function score(c, q) {
    if (!q) return { s: 0, pos: [] };
    const pos = match(q, c.label);
    if (pos) {
      const spread = pos[pos.length - 1] - pos[0];
      return { s: 100 - pos[0] * 3 - spread, pos };
    }
    const extra = `${c.group} ${c.hint || ''} ${c.keys || ''}`;
    return match(q, extra) ? { s: 10, pos: [] } : null;
  }
  function mark(label, pos) {
    const span = document.createElement('span'); span.className = 'cp-label';
    const set = new Set(pos);
    [...label].forEach((ch, i) => {
      if (set.has(i)) { const m = document.createElement('mark'); m.textContent = ch; span.appendChild(m); }
      else span.appendChild(document.createTextNode(ch));
    });
    return span;
  }

  // The last few commands used, newest first, kept per browser. Storage may be blocked: then no recents.
  const RECENT_KEY = 'saladi-palette-recent';
  const idOf = (c) => c.id || c.label;
  function recents() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch (e) { return []; }
  }
  function remember(c) {
    const ids = [idOf(c), ...recents().filter(id => id !== idOf(c))].slice(0, 3);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(ids)); } catch (e) {}
  }

  function render() {
    const list = ui.list; list.textContent = '';
    const q = ui.input.value.trim().toLowerCase().replace(/\s+/g, '');
    const recent = recents();
    let shown = COMMANDS.filter(c => !c.when || c.when())
      .map((c, order) => ({ c, order, m: score(c, q), r: recent.indexOf(idOf(c)) })).filter(x => x.m);
    // While searching, best match first and no group headings. Otherwise recent ones lead under
    // their own heading, then the rest in their usual groups.
    if (q) shown.sort((a, b) => b.m.s - a.m.s || a.order - b.order);
    else shown.sort((a, b) => (a.r < 0) - (b.r < 0) || (a.r - b.r) * (a.r >= 0) || a.order - b.order);
    let group = '';
    for (const { c, m, r } of shown) {
      const g = !q && r >= 0 ? 'Recent' : c.group;
      if (!q && g !== group) {
        group = g;
        const h = document.createElement('p'); h.className = 'cp-group'; h.textContent = group;
        h.setAttribute('role', 'presentation'); list.appendChild(h);
      }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cp-item';
      b.id = 'cp-opt-' + list.querySelectorAll('.cp-item').length;
      b.setAttribute('role', 'option'); b.tabIndex = -1;
      b.innerHTML = `<span class="cp-ico">${c.icon}</span><span class="cp-label"></span><span class="cp-hint"></span>`;
      b.querySelector('.cp-label').replaceWith(mark(c.label, m.pos));
      b.querySelector('.cp-hint').textContent = c.hint || '';
      b.addEventListener('click', () => run(c));
      b.addEventListener('pointermove', () => select(ui.items.indexOf(b), false));
      b._cmd = c;
      list.appendChild(b);
    }
    if (!shown.length) list.innerHTML = '<p class="cp-empty">No matches.</p>';
    ui.items = [...list.querySelectorAll('.cp-item')];
    ui.status.textContent = q ? `${ui.items.length} ${ui.items.length === 1 ? 'result' : 'results'}` : '';
    select(0);
  }
  function select(i, scroll = true) {
    const items = ui.items;
    if (!items.length) { ui.active = -1; ui.input.removeAttribute('aria-activedescendant'); return; }
    ui.active = (i + items.length) % items.length;        // wraps top to bottom
    items.forEach((el, k) => { el.classList.toggle('on', k === ui.active); el.setAttribute('aria-selected', String(k === ui.active)); });
    ui.input.setAttribute('aria-activedescendant', items[ui.active].id);
    if (scroll) items[ui.active].scrollIntoView({ block: 'nearest' });
  }
  function run(c) { remember(c); close(); c.run(); }

  function close() {
    if (!ui) return;
    const { back, box, from } = ui; ui = null;
    back.remove(); box.remove();
    if (window.lenis) window.lenis.start();
    if (from && from.focus) from.focus({ preventScroll: true });
  }

  function injectStyle() {
    if (document.getElementById('cp-style')) return;
    const s = document.createElement('style'); s.id = 'cp-style'; s.textContent = css; document.head.appendChild(s);
  }

  function open() {
    if (ui) return;
    injectStyle();
    const back = document.createElement('div'); back.className = 'cp-back';
    const box = document.createElement('div'); box.className = 'cp';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Search the site');
    box.innerHTML = `
      <label class="cp-field">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input class="cp-input" type="text" placeholder="Where to?" autocomplete="off" spellcheck="false"
               role="combobox" aria-expanded="true" aria-controls="cp-list" aria-autocomplete="list" aria-label="Search pages and links">
        <button class="cp-esc" type="button" aria-label="Close">esc</button>
      </label>
      <div class="cp-list" id="cp-list" role="listbox" aria-label="Results" data-lenis-prevent></div>
      <p class="cp-sr" role="status" aria-live="polite"></p>`;
    document.body.append(back, box);
    ui = { back, box, input: box.querySelector('.cp-input'), list: box.querySelector('.cp-list'),
           status: box.querySelector('[role="status"]'), from: document.activeElement };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      box.animate([{ opacity: 0, transform: 'translateX(-50%) translateY(-8px) scale(.98)' }, { opacity: 1, transform: 'translateX(-50%)' }],
                  { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' });
      back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    }
    render();
    if (window.lenis) window.lenis.stop();               // smooth-scroll pages: hold the page still behind the palette
    ui.input.addEventListener('input', render);
    back.addEventListener('pointerdown', close);
    box.querySelector('.cp-esc').addEventListener('click', close);
    ui.input.focus({ preventScroll: true });
  }

  // Capture phase, so page shortcuts (arrow keys on the homepage) never see keys meant for the palette.
  addEventListener('keydown', e => {
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey) {
      e.preventDefault(); e.stopPropagation();
      ui ? close() : open();
      return;
    }
    if (!ui) return;
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); select(ui.active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(ui.active - 1); }
    else if (e.key === 'Enter' && ui.active >= 0) { e.preventDefault(); run(ui.items[ui.active]._cmd); }
    else if (e.key === 'Tab') { e.preventDefault(); select(ui.active + (e.shiftKey ? -1 : 1)); ui.input.focus(); }   // focus stays inside
  }, true);

  // The homepage turns every wheel turn into card motion and blocks normal scrolling.
  // While the palette is open, keep wheel events to ourselves so its list scrolls instead.
  addEventListener('wheel', e => { if (ui) e.stopPropagation(); }, { capture: true, passive: true });

  // A small search button beside the theme toggle: the way in on phones, and a hint of the shortcut on desktop.
  function addButton() {
    const toggle = document.getElementById('theme');
    if (!toggle || document.querySelector('.cp-open')) return;
    injectStyle();
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cp-open';
    btn.setAttribute('aria-label', 'Search the site');
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="cp-keys">${mac ? '⌘K' : 'Ctrl K'}</span>`;
    btn.addEventListener('click', open);
    const wrap = document.createElement('span'); wrap.className = 'cp-wrap';
    toggle.replaceWith(wrap); wrap.append(btn, toggle);
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', addButton); else addButton();

  window.saladiPalette = { open, close };
})();
