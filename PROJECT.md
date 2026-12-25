# saladi.dev: project guide

For humans and AI agents. Read this first before changing anything in this repo.

## What it is

The personal website of **Akash Saladi** (full name Harsha Siva Akash Saladi), a CSE student at SRM University AP. Right now it is a front door to the portfolio: an endless column of capsule cards that introduce him one at a time, viewed through a glass-lens effect.

- Live: https://saladi.dev (also https://www.saladi.dev; https://saladi-dev.vercel.app redirects here)
- Repo: https://github.com/akashsaladi/saladi.dev (public)
- Owner: Akash Saladi, GitHub `akashsaladi`

## Pages and public files

| URL | File | What it is |
|---|---|---|
| `/` | `index.html` | Homepage: the card column. Full screen, no scrolling, no footer (by design). |
| `/certifications` | `certifications/index.html` | Card grid of 5 certifications, with the shared footer. Smooth scrolling (Lenis 1.1.13 from unpkg, desktop only) and fade-up reveals on scroll. |
| `/resume` | `resume.pdf` | One-page resume PDF (rewrite in `vercel.json`). |
| `/jobdesk` | JobDesk repo, `gh-pages` branch | Job Desk download page. GitHub Pages hosts it and `vercel.json` shows it here. |
| `/certifications/*.pdf`, `*.jpg` | `certifications/` | Original certificate files. `certifications/thumbs/` holds small preview images. |
| `/favicon.svg` | `favicon.svg` | Telugu letter ఆ, dark on orange (the light-theme card). |
| | `site-footer.js`, `site-footer.css` | Shared footer injected into any page with `<footer class="site-footer" data-site-footer></footer>`. Edit once, every page updates. Not used on the homepage. |
| | `palette.js` | Command palette on every page (see below). Load it with `<script src="/palette.js" defer></script>`. |
| | `mail-picker.js` | Clicking any `mailto:` link opens a small menu: Gmail, Outlook, copy address, default mail app. After 3 seconds Gmail opens in a new tab. |
| | `vercel.json` | `/resume` rewrite and PDF headers (inline view, saved as `Akash-Saladi-Resume.pdf`, no caching). |
| | `.vercelignore`, `.gitignore` | Keep `*.mp4` (a design reference video) and `.vercel/` out of deploys and git. |

## How the homepage works

Everything is plain HTML, CSS and JavaScript in `index.html`. No framework, no build step.

1. **Cards are drawn in code.** Eight capsule cards are painted onto one tall offscreen 2D canvas (the "strip"). Card order: I am, ఆ (Telugu), Akash ("means sky"), Saladi, .dev, What I build, Dinner’s ready, Wanna hire?. Each card has a caption shown bottom-left. On the last card the scroll parks and two cute spiders swing in on threads from the screen edges holding Certifications and Resume buttons; scrolling on reels them back up.
2. **Glass lens.** A WebGL fragment shader samples the strip and, the further a pixel is from the vertical centre, stretches it wider, blurs it and splits the colour channels. The centre card stays sharp. If WebGL fails, a plain 2D canvas fallback scrolls the strip.
3. **Motion.** Cards auto-scroll upward. Wheel, mouse drag, touch swipe and arrow keys speed it up or reverse it. `?card=N` starts on card N.
4. **Themes.** Dark (default): black, white, graphite, grey, electric lime `#c6ff3d`. Light: the original palette, paper white, signal orange, cobalt `#2443ff`, ink. Each card has its own colours per theme (`THEMES` in the script). The choice is stored in `localStorage` key `saladi-theme` and shared by all pages.
5. **Glass orb toggle.** Top right. A plain HTML/CSS rebuild of Rewamp UI's GlassOrbToggle (read from its source, not installed). Switching themes uses a circular View Transition reveal.
6. **Visitor counter.** The last card says "N people have tasted this dish". Stored by the free Abacus service (`abacus.jasoncameron.dev`, namespace `saladi-dev`, key `tasted`; previews off saladi.dev use `tasted-preview`). Each browser counts once (`localStorage` key `saladi-tasted`).
7. **Links.** Every link opens in a new tab and pops a glass bubble animation at the click point. The email link opens the mail picker instead.

## Command palette

`palette.js`, on the homepage and the certifications page. **Ctrl+K** (⌘K on Mac), or the search button beside the theme toggle, opens a search box.

- Commands: Home, Certifications, Resume (new tab), Email me (opens the mail picker), GitHub, LinkedIn, X, Instagram, and a light/dark theme switch. A page's own entry is hidden on that page.
- Typing matches letters in order anywhere in a name ("crt" finds Certifications) and lights them up. Extra search words live in each command's `keys` (e.g. "cv" finds Resume, "twitter" finds X).
- Arrow keys or Tab move, Enter runs, Esc closes. The last three commands used show first under "Recent" (`localStorage` key `saladi-palette-recent`).
- While open it keeps keys and wheel events away from the page, so the homepage cards and the certifications page's smooth scrolling stay still.
- To add a command, add an entry to `COMMANDS` in `palette.js`: `group`, `label`, `hint`, `icon`, `run`, and optionally `keys` and `when`.

Fonts (Google Fonts): Bricolage Grotesque (display), Instrument Serif italic (accents), Geist and Geist Mono (UI and small print), Noto Sans Telugu (ఆ).

## Deploy and domain

- Push to `main` on GitHub and Vercel deploys automatically in about 10 seconds (Vercel project `saladi-dev`, account `hirishi`).
- Domain registered at **name.com**. DNS stays at name.com: two A records for `@` (`216.198.79.1`, `64.29.17.1`) and a CNAME for `www` pointing to Vercel.
- Email `akash@saladi.dev`: MX records point to Zoho (India). Zoho's free plan cannot forward to Gmail; switching to name.com's free forwarding was suggested but not confirmed as done.

## Conventions

- No em dashes or en dashes in any copy (they read as AI-written). Use commas, colons, "to" for ranges, "·" as a separator.
- No "hirishi" branding anywhere (old handle). Everything uses Akash Saladi / akashsaladi.
- Test locally with `python3 -m http.server 8000` in this folder, then open http://localhost:8000.

## History


1. **Brief.** Akash bought `saladi.dev` and asked for a coming-soon site inspired by a design video (capsule cards scrolling through a glass lens), revealing his identity slide by slide, fully personal, no "hirishi" branding.
2. **First build.** WebGL lens shader + canvas cards in the reference's white look. Akash said it copied the reference too closely.
3. **Own palettes.** Tried an Andhra palette (turmeric, teal, kumkum) and was rejected; then offered four directions and Akash picked mono + electric lime. Added a kolam (muggulu) dot motif and the Telugu letter ఆ.
4. **Light and dark.** Light theme became the first palette (white, orange, cobalt); dark stayed mono + lime. Dark is the default. Added the glass orb toggle (later made smaller) and upgraded fonts.
5. **Contact.** Social icons (GitHub, LinkedIn, X `akash_saladi`, Instagram), email `akash@saladi.dev`, envelope icon later removed, all links open in new tabs with a bubble animation.
6. **Favicon.** ఆ in the light-theme colours. A separate 1024px PNG was made for an email profile picture (kept outside this repo).
7. **Visitor counter** added to the last card (all-time total, not live).
8. **Deploy.** First deployed from the local folder with the Vercel CLI, then moved to this public GitHub repo connected to Vercel. DNS pointed from name.com.
9. **Copy cleanup.** Removed all em dashes from captions, labels and titles.
10. **Resume** published at `/resume` (one-page PDF from the private `akashsaladi/resume` repo).
11. **Certifications.** Hosted the Keysight and WISER certificates under `/certifications/`, then built the `/certifications` page in the site's style. Fixed the Keysight PDF's built-in title, which was misspelled "SRM Certifiactes".
12. **Footer.** Built a shared footer with a full-width "Akash Saladi" wordmark and "Interested? Let's connect." It was added to the homepage too, but Akash asked to keep the homepage full screen, so the footer lives on the other pages only.

13. **Tab title.** Briefly "Sky Saladi · something's cooking" (Akash means "sky"), then set to just "Akash Saladi" at Akash's request. Keep it that way.

14. **Smoother certifications page.** Scrolling stuttered, mainly on phones: the footer wordmark re-measured itself on every resize event, which phones fire while scrolling as the address bar hides; the card labels used a backdrop blur that is redrawn every frame. Fixed both (refit only when the width changes; solid label background), decoded images asynchronously, and added Lenis smooth scrolling plus fade-up reveals. The bottom wordmark only fades (no slide) so it can always reach its trigger.

15. **Full-width certifications page** (2026-12-01). Removed the 1120px column limit on the page and the shared footer.

16. **Wanna hire? card** (2026-12-01). Eighth homepage card with two swinging spiders holding Certifications and Resume buttons. The spider is drawn in SVG from a reference image Akash supplied, in the theme colours.

17. **Mail picker** (2026-12-01). The `mailto:` link opened Chrome because Windows hands mailto to the system's default mail handler, which no website can change. Added a menu of Gmail, Outlook, copy and default app. A timer that opened the default app failed silently: browsers only allow launching an outside app for about 5 seconds after a click. Akash chose a 3 second timer that opens Gmail in a new tab instead; if the browser blocks it, the Gmail button asks for one tap.

18. **Command palette** (2026-12-08). Ctrl+K search over every page, link and setting on the site, built in small steps. See "Command palette" above.

19. **v2 rebuild on the `redesign` branch** (2026-12-09). A full rebuild in React, Vite and Tailwind, laid out like an X profile, using components adapted from Rewamp-UI. `main` and the live site are unchanged. Static files moved into `public/` so their URLs stay the same. Content comes only from the resume (no phone number). Every picture is a named placeholder until its file is added (list in `IMAGES.md`). The old palette and mail picker were ported to React with the same behaviour. The npm scripts call Vite's JS file directly because npm's Windows shortcuts break on the `&` in this folder's path. See `README.md` on that branch.

## Open items

- Email forwarding for `akash@saladi.dev` not confirmed working.
- The real site will eventually replace the coming-soon page. The v2 rebuild on `redesign` is that site; it needs its pictures (`IMAGES.md`) before merging.
