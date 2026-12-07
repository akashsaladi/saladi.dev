// Command palette for every saladi.dev page: Ctrl+K (or Cmd+K) opens a search box
// that jumps anywhere on the site. Uses the page's own colour tokens.
(() => {
  const css = `
  .cp-back { position:fixed; inset:0; z-index:60; background:color-mix(in srgb, var(--bg) 55%, transparent);
             -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); }
  .cp { position:fixed; z-index:61; left:50%; top:min(18vh, 140px); transform:translateX(-50%);
        width:min(560px, calc(100vw - 32px)); border-radius:24px; overflow:hidden;
        background:color-mix(in srgb, var(--bg) 92%, transparent); color:var(--ink);
        border:1px solid color-mix(in srgb, var(--ink) 14%, transparent);
        box-shadow:0 30px 80px -24px rgba(0,0,0,.6); font-family:Geist, system-ui, sans-serif; }
  .cp-field { display:flex; align-items:center; gap:12px; padding:16px 18px;
              border-bottom:1px solid color-mix(in srgb, var(--ink) 10%, transparent); }
  .cp-field svg { width:18px; height:18px; color:var(--muted); flex:none; }
  .cp-input { flex:1; min-width:0; border:0; outline:none; background:none; color:var(--ink);
              font:500 17px Geist, system-ui, sans-serif; }
  .cp-input::placeholder { color:var(--muted); }
  .cp-esc { font:500 11px "Geist Mono", ui-monospace, monospace; color:var(--muted); padding:4px 7px; border-radius:7px;
            border:1px solid color-mix(in srgb, var(--ink) 14%, transparent); }
  .cp-list { max-height:min(52vh, 420px); overflow-y:auto; padding:8px; overscroll-behavior:contain; }
  .cp-empty { padding:22px 12px; text-align:center; color:var(--muted); font-size:14px; }
  .cp-group { padding:10px 10px 6px; font:500 11px "Geist Mono", ui-monospace, monospace; letter-spacing:.12em;
              text-transform:uppercase; color:var(--muted); }
  .cp-item { display:flex; align-items:center; gap:12px; width:100%; padding:11px 12px; border:0; border-radius:14px;
             background:none; color:var(--ink); font:500 15px Geist, system-ui, sans-serif; text-align:left; cursor:pointer; }
  .cp-item:hover { background:color-mix(in srgb, var(--ink) 7%, transparent); }
  .cp-ico { display:grid; place-items:center; width:32px; height:32px; border-radius:10px; flex:none;
            background:color-mix(in srgb, var(--ink) 7%, transparent); }
  .cp-ico svg { width:16px; height:16px; }
  .cp-hint { margin-left:auto; font:500 12px "Geist Mono", ui-monospace, monospace; color:var(--muted); white-space:nowrap; }`;

  const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${extra}>${d}</svg>`;
  const go = (url) => () => { location.href = url; };
  const tab = (url) => () => { window.open(url, '_blank', 'noopener,noreferrer'); };
  const here = (path) => location.pathname.replace(/\/$/, '') === path.replace(/\/$/, '');

  // Every command: group, label, hint, icon, run. `when` hides one that makes no sense on this page.
  const COMMANDS = [
    { group: 'Pages', label: 'Home', hint: 'saladi.dev', run: go('/'), when: () => !here('/'),
      icon: I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>') },
    { group: 'Pages', label: 'Certifications', hint: '/certifications', run: go('/certifications'), when: () => !here('/certifications'),
      icon: I('<circle cx="12" cy="9" r="6"/><path d="m8.5 13.5-1.5 7 5-3 5 3-1.5-7"/>') },
    { group: 'Pages', label: 'Resume', hint: 'PDF, new tab', run: tab('/resume'),
      icon: I('<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>') },
  ];

  let ui = null;   // { back, box, input, list, from }

  function render() {
    const list = ui.list; list.textContent = '';
    const shown = COMMANDS.filter(c => !c.when || c.when());
    let group = '';
    for (const c of shown) {
      if (c.group !== group) {
        group = c.group;
        const h = document.createElement('p'); h.className = 'cp-group'; h.textContent = group; list.appendChild(h);
      }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cp-item';
      b.innerHTML = `<span class="cp-ico">${c.icon}</span><span class="cp-label"></span><span class="cp-hint"></span>`;
      b.querySelector('.cp-label').textContent = c.label;
      b.querySelector('.cp-hint').textContent = c.hint || '';
      b.addEventListener('click', () => run(c));
      list.appendChild(b);
    }
    if (!shown.length) list.innerHTML = '<p class="cp-empty">No matches.</p>';
  }
  function run(c) { close(); c.run(); }

  function close() {
    if (!ui) return;
    const { back, box, from } = ui; ui = null;
    back.remove(); box.remove();
    if (from && from.focus) from.focus({ preventScroll: true });
  }

  function open() {
    if (ui) return;
    if (!document.getElementById('cp-style')) {
      const s = document.createElement('style'); s.id = 'cp-style'; s.textContent = css; document.head.appendChild(s);
    }
    const back = document.createElement('div'); back.className = 'cp-back';
    const box = document.createElement('div'); box.className = 'cp';
    box.innerHTML = `
      <label class="cp-field">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input class="cp-input" type="text" placeholder="Where to?" autocomplete="off" spellcheck="false">
        <span class="cp-esc">esc</span>
      </label>
      <div class="cp-list"></div>`;
    document.body.append(back, box);
    ui = { back, box, input: box.querySelector('.cp-input'), list: box.querySelector('.cp-list'), from: document.activeElement };
    render();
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
  }, true);

  window.saladiPalette = { open, close };
})();
