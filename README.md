<div align="center">

# saladi.dev v2 · showcase

**The personal site of Akash Saladi: one scrolling page about computer vision, TinyML and the web.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?logo=framer&logoColor=white)](https://motion.dev/)

[Overview](#overview) •
[How it works](#how-it-works) •
[Quick start](#quick-start) •
[Pictures](#adding-pictures) •
[Project structure](#project-structure)

</div>

---

## Table of contents

- [Overview](#overview)
- [How it works](#how-it-works)
- [Quick start](#quick-start)
- [Usage](#usage)
- [Adding pictures](#adding-pictures)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## Overview

This branch (`showcase`) keeps the live front page as it is and puts a full portfolio behind it. There are two pages:

- **Front door (`/`):** the original page, a column of cards bent by a hand-written WebGL lens. It gains one thing, a liquid glass **Enter portfolio** button. The glass is drawn in the same shader, so it bends the cards moving behind it. On click it grows until it fills the screen and the portfolio opens.
- **Portfolio (`/portfolio`):** a React page with everything else.

What's on the portfolio:

- **Hello:** who Akash is in one sentence, over the Space Tidal backdrop.
- **Experience and education:** roles and studies, newest first, with links to the work.
- **Events:** Qiskit Fall Fest 2026 with a two-qubit circuit that runs, and NGIS 2026.
- **Projects (`/projects`):** its own page. Job Desk with a form that stops before Submit, a leaf where you find the pest the way a tiny camera would, a number plate reader and the quantum result, then eight more with filters.
- **Certificates:** each with a link to verify, and the tools he uses.
- **Contact:** email, resume and profiles under the Space Spiral backdrop.
- **Top bar:** one piece of liquid glass with the sections, search (`Ctrl K` or `/`) and the theme switch.

Everything written on the portfolio lives in one file, `src/data/profile.js`. The facts come from `public/resume.pdf` and each project's own README.

> **Bottom line:** the page works in night and daylight themes, on phones and desktops. The photos are still missing, and their spots stay closed until the files in `IMAGES.md` are added.

---

## How it works

```mermaid
flowchart LR
    H["index.html: front door, WebGL"] -- "Enter portfolio" --> D["portfolio/index.html: React page"]
    A["src/data/profile.js"] --> D
    C["Sky, demos, glass"] --> D
    H --> E["Vite build to dist/"]
    D --> E
    E --> F["Vercel"]
```

1. **Content:** `profile.js` holds every fact, link and picture name. Sections only read from it.
2. **Backdrops:** Space Tidal and Space Spiral play as recorded video, only while they are on screen. The 404 page draws the real night sky from a star list (`src/lib/sky.js`).
3. **Glass:** `src/components/Glass.jsx` draws a small lens picture and hands it to an SVG filter that bends the page behind the element. Only Chromium browsers can do that, so Safari and Firefox show frosted glass of the same shape.
4. **Addresses:** `/projects` is its own page and `/research` opens it at the research. `/events`, `/certifications` and `/contact` open the portfolio at that section, anything else shows the 404 page, and `/resume` still opens the PDF.
5. **Build:** Vite builds both pages into `dist/`. Framer Motion, which runs the animations, loads in its own chunk.

---

## Quick start

### Prerequisites

- Node.js 20 or newer

### 1. Clone and switch to this branch

```bash
git clone https://github.com/akashsaladi/saladi.dev.git
cd saladi.dev
git checkout showcase
```

### 2. Install

```bash
npm install
```

### 3. Run

```bash
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

The npm scripts call `node node_modules/vite/bin/vite.js` directly instead of `vite`. npm's Windows shortcuts break when the folder path has an `&` in it, and this one does.

---

## Usage

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site locally and reloads on every save |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built `dist/` to check it before deploying |

**Changing content:** edit `src/data/profile.js`. Milestones are listed newest first.

---

## Adding pictures

A spot that needs a picture stays closed until its file exists. Put the file in `public/images/` under the right name, then rebuild (or restart the dev server) and it shows up with no code changes. The full list, with sizes, is in [`IMAGES.md`](IMAGES.md).

---

## Project structure

```
saladi.dev/
├── README.md              ← you are here
├── IMAGES.md              ← pictures to add, with names and sizes
├── DESIGN.md              ← why the portfolio looks the way it does
├── PROJECT.md             ← history and notes on the site
├── index.html             ← the front door: cards, lens shader, Enter portfolio button
├── portfolio/index.html   ← page shell for the React portfolio
├── vercel.json            ← build settings, /resume rewrite, routes for the app
├── public/                ← files served as they are
│   ├── resume.pdf
│   ├── palette.js         ← search on the front door
│   ├── mail-picker.js     ← email menu on the front door
│   ├── certifications/    ← certificate files and thumbnails
│   ├── third-party.txt    ← licences of the backdrop and the star list
│   └── images/            ← your pictures go here, space/ holds the backdrop
└── src/
    ├── data/profile.js    ← all the content
    ├── data/stars.js      ← star positions
    ├── lib/               ← the sky, themes
    ├── App.jsx            ← the page, search, email menu, old-address jumps
    ├── sections/          ← hero, experience, events, certificates, contact, and the project stories
    ├── components/        ← sky, demos, glass, top bar, search, email menu
    │   └── rewamp/        ← theme switch adapted from Rewamp-UI
    └── pages/             ← all projects, the 404 page
```

---

## Documentation

| Document | Who it is for |
|---|---|
| [`PROJECT.md`](PROJECT.md) | Anyone changing the site: decisions, history and open items |
| [`DESIGN.md`](DESIGN.md) | Anyone changing how the portfolio looks |
| [`IMAGES.md`](IMAGES.md) | The list of pictures to add |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot find module '...\vite\bin\vite.js'` | Run `npm install` first. Use `npm run dev`, not `npx vite`, when the folder path has an `&`. |
| A picture doesn't show up | Check the file is in `public/images/` and the name matches exactly, in lower case, then rebuild or restart the dev server. |
| Gmail doesn't open after the countdown | The browser blocked the new tab. Click the Gmail button in the menu. |

---

## Roadmap

- [x] Sections, search, email menu, themes
- [ ] Add the pictures listed in `IMAGES.md`
- [x] Link each project to its own repository
- [x] Front door with the Enter portfolio button
- [ ] Merge into `main` when it's ready to replace the live site

---

## Acknowledgements

- [Rewamp-UI](https://github.com/palakonweb/Rewamp-UI) for the glass orb switch
- [backdrops.fun](https://github.com/palakonweb/backdrops-fun) by Palak Sharma for the Space Tidal and Space Spiral backdrops (MIT)
- [d3-celestial](https://github.com/ofrohn/d3-celestial) for the star positions (BSD 3-Clause)
- [liquid-glass](https://github.com/bilalgursen/liquid-glass) for the look of the glass (the code here is its own, much smaller version)
- Design references: sites collected on [motionsites.ai](https://motionsites.ai/) and [bestdesignsonx.com](https://bestdesignsonx.com/)
- [Lucide](https://lucide.dev/) icons
- Fonts: Anek Telugu on the portfolio, and Bricolage Grotesque, Geist, Geist Mono and Instrument Serif on the front page, all from Google Fonts

---

## License

No license chosen yet. All rights reserved. Please ask before reusing the content or design.
