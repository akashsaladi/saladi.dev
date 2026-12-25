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

The live front page stays as it is, with a full portfolio behind it:

- **Front door (`/`):** a column of cards bent by a hand-written WebGL lens, with a liquid glass **Enter portfolio** button that grows until the portfolio opens.
- **Portfolio (`/portfolio`):** one day under one sky, filmed in a single take. Scrolling moves the camera through six real-time 3D places.
- **All projects (`/projects`):** every project by name, each with a small moving drawing of what it does.

The places in the film, and what you can do in each:

- **Above the clouds at dawn:** hello.
- **A cotton leaf in the morning:** the pest detector looks for a bug.
- **A traffic signal at midday:** the plate reader picks out a car and reads its plate.
- **A desk on a terrace at golden hour:** Job Desk fills in a form, then waits for you to press Submit.
- **A quantum computer on an evening stage:** Qiskit Fall Fest 2026 and the quantum research, with a two-qubit circuit to run.
- **The night sky:** experience, education, certificates, tools and contact, under real stars.

Everything written on the site lives in one file, `src/data/profile.js`. The facts come from `public/resume.pdf` and each project's own README.

> **Bottom line:** works on phones and desktops, and shows still pictures instead of the film when motion is turned off. It needs a fair graphics chip to look its best, so slower machines get a softer picture. Photos of events are still missing, and their spots stay closed until the files in `IMAGES.md` are added.

---

## How it works

```mermaid
flowchart LR
    H["index.html: front door, WebGL"] -- "Enter portfolio" --> D["portfolio/index.html: React page"]
    A["src/data/profile.js"] --> D
    C["src/film: engine, sky, six scenes (three.js)"] --> D
    H --> E["Vite build to dist/"]
    D --> E
    E --> F["Vercel"]
```

1. **Content:** `profile.js` holds every fact, link and picture name. Sections only read from it.
2. **Film:** `src/film/engine.js` turns the scroll position into a moment in a chapter, draws it with three.js and hides each change of place in the sky. All light comes from the hour (`src/film/sky.js`). `/dev/film.html?scene=field` shows one chapter alone while working on it.
3. **Glass:** `src/components/Glass.jsx` draws a small lens picture and hands it to an SVG filter that bends the page behind the element. Only Chromium browsers can do that, so Safari and Firefox show frosted glass of the same shape.
4. **Addresses:** `/projects` is its own page. `/research`, `/events`, `/certifications` and `/contact` open the portfolio at that section, anything else shows the 404 page, and `/resume` still opens the PDF.
5. **Build:** Vite builds both pages into `dist/`. The film's code loads after the words are on screen.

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

**Changing content:** edit `src/data/profile.js`. Roles are listed newest first.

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
│   ├── third-party.txt    ← licences of three.js, the font and the star list
│   └── images/            ← your pictures go here, film/ holds the still pictures
└── src/
    ├── data/profile.js    ← all the content
    ├── data/stars.js      ← star positions
    ├── film/              ← the 3D film: engine, sky, chapters and scenes
    ├── lib/               ← 404 page sky, themes
    ├── App.jsx            ← the page, search, email menu, old-address jumps
    ├── sections/          ← the words of each chapter, and the credits at the end
    ├── components/        ← glass, top bar, search, email menu, project drawings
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
- [three.js](https://threejs.org/) for the 3D (MIT)
- [d3-celestial](https://github.com/ofrohn/d3-celestial) for the star positions (BSD 3-Clause)
- [liquid-glass](https://github.com/bilalgursen/liquid-glass) for the look of the glass (the code here is its own, much smaller version)
- Design references: sites collected on [motionsites.ai](https://motionsites.ai/) and [bestdesignsonx.com](https://bestdesignsonx.com/)
- [Lucide](https://lucide.dev/) icons
- Fonts: Mona Sans (SIL OFL 1.1) on the portfolio, and Bricolage Grotesque, Geist, Geist Mono and Instrument Serif on the front page

---

## License

No license chosen yet. All rights reserved. Please ask before reusing the content or design.
