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
  .cp-empty { padding:22px 12px; text-align:center; color:var(--muted); font-size:14px; }`;

  let ui = null;   // { back, box, input, list, from }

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
      <div class="cp-list"><p class="cp-empty">Nothing here yet.</p></div>`;
    document.body.append(back, box);
    ui = { back, box, input: box.querySelector('.cp-input'), list: box.querySelector('.cp-list'), from: document.activeElement };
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
