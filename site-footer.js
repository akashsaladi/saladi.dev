// Shared footer for every saladi.dev page: put <footer class="site-footer" data-site-footer></footer>
// on the page and load this script. Edit the footer here once and every page updates.
(() => {
  const el = document.querySelector('[data-site-footer]');
  if (!el) return;
  const ext = 'target="_blank" rel="noopener noreferrer"';
  el.innerHTML = `
    <div class="sf-inner">
      <div class="sf-top">
        <div>
          <p class="sf-kicker">Interested?<br>Let's connect.</p>
          <a class="sf-mail" href="mailto:akash@saladi.dev">akash@saladi.dev</a>
        </div>
        <nav class="sf-cols" aria-label="Footer">
          <div>
            <p class="sf-h">Site</p>
            <a href="/">Home</a>
            <a href="/certifications">Certifications</a>
            <a href="/resume" ${ext}>Resume</a>
          </div>
          <div>
            <p class="sf-h">Social</p>
            <a href="https://github.com/akashsaladi" ${ext}>GitHub</a>
            <a href="https://www.linkedin.com/in/akashsaladi" ${ext}>LinkedIn</a>
            <a href="https://x.com/akash_saladi" ${ext}>X</a>
            <a href="https://www.instagram.com/akashsaladi" ${ext}>Instagram</a>
          </div>
        </nav>
      </div>
      <div class="sf-bottom">
        <span>© ${new Date().getFullYear()} Akash Saladi</span>
        <span>Made in Amaravati, India</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </div>
    <div class="sf-word" aria-hidden="true"><span class="sf-fit"><b>Akash</b> <i>Saladi</i></span></div>`;

  // Back to top scrolls smoothly instead of jumping.
  el.querySelector('a[href="#top"]').addEventListener('click', e => {
    e.preventDefault();
    if (window.lenis) window.lenis.scrollTo(0, { duration: 1.4 });
    else scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // Size the wordmark so it spans the full width, whatever the screen.
  const word = el.querySelector('.sf-word'), fit = el.querySelector('.sf-fit');
  const size = () => {
    word.style.fontSize = '100px';
    const avail = word.clientWidth - parseFloat(getComputedStyle(word).paddingLeft) * 2;
    word.style.fontSize = (100 * avail / fit.scrollWidth) + 'px';
  };
  let lastW = 0, raf = 0;
  const refit = () => {                       // phones fire resize while scrolling (URL bar); ignore height-only changes
    if (word.clientWidth === lastW) return;
    lastW = word.clientWidth; cancelAnimationFrame(raf); raf = requestAnimationFrame(size);
  };
  size(); lastW = word.clientWidth;
  if (document.fonts) document.fonts.ready.then(size);
  addEventListener('resize', refit, { passive: true });
})();
