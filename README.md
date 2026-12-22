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

- **Hero:** name in large type, one plain line, three facts, and a small number plate reader after his ANPR research.
- **Highlights:** Job Desk and Qiskit Fall Fest 2026, one big panel each. The Job Desk logo has a piece of glass on it that you can drag, and the fest panel has a two-qubit circuit you can run.
- **Projects:** ten more projects. Two have picture cards, the rest are rows, and glass tabs filter them by web, AI and vision, quantum, or apps and tools.
- **Research:** the TinyML pest detector as a small pipeline, then the ANPR and quantum work.
- **Events:** Qiskit Fall Fest 2026 and NGIS 2026, with a stack of photos to drag through.
- **Milestones:** an airport-style split-flap board.
- **Certificates, skills, contact:** certificates link to their proof, skills run as large moving type (with a pause button).
- **Dock:** a floating glass menu with a lens that slides to the section on screen, search (`Ctrl K` or `/`) and the theme switch.

Everything written on the portfolio lives in one file, `src/data/profile.js`. The facts come from `public/resume.pdf` and each project's own README.

> **Bottom line:** the page works end to end in dark and light, on phones and desktops, but the pictures are placeholders until the files in `IMAGES.md` are added.

---

## How it works

```mermaid
flowchart LR
    H["index.html: front door, WebGL"] -- "Enter portfolio" --> D["portfolio/index.html: React page"]
    A["src/data/profile.js"] --> D
    C["Rewamp-UI components"] --> D
    H --> E["Vite build to dist/"]
    D --> E
    E --> F["Vercel"]
```

1. **Content:** `profile.js` holds every fact, link and picture name. Sections only read from it.
2. **Components:** the animated pieces in `src/components/rewamp/` are adapted from [Rewamp-UI](https://github.com/palakonweb/Rewamp-UI) to use the site's colours, work with a keyboard and respect reduced motion.
3. **Glass:** `src/components/Glass.jsx` draws a small lens picture and hands it to an SVG filter that bends the page behind the element. Only Chromium browsers can do that, so Safari and Firefox show frosted glass of the same shape.
4. **Addresses:** `/projects`, `/research`, `/events`, `/certifications` and `/contact` open the portfolio at that section, anything else shows the 404 page, and `/resume` still opens the PDF.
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

Every spot that needs a picture shows a dashed box with the file name it expects, for example `images/unibuddy.jpg`. Put a file with that name in `public/images/` and it appears with no code changes. The full list, with sizes, is in [`IMAGES.md`](IMAGES.md).

---

## Project structure

```
saladi.dev/
├── README.md              ← you are here
├── IMAGES.md              ← pictures to add, with names and sizes
├── PROJECT.md             ← history and notes on the site
├── index.html             ← the front door: cards, lens shader, Enter portfolio button
├── portfolio/index.html   ← page shell for the React portfolio
├── vercel.json            ← build settings, /resume rewrite, routes for the app
├── public/                ← files served as they are
│   ├── resume.pdf
│   ├── palette.js         ← search on the front door
│   ├── mail-picker.js     ← email menu on the front door
│   ├── certifications/    ← certificate files and thumbnails
│   └── images/            ← your pictures go here
└── src/
    ├── data/profile.js    ← all the content
    ├── lib/               ← dark and light theme
    ├── App.jsx            ← the page, search, email menu, old-address jumps
    ├── sections/          ← hero, highlights, projects, research, events, milestones, certificates, skills, contact
    ├── components/        ← glass, dock, detection box, split-flap board, search, email menu, image slots
    │   └── rewamp/        ← components adapted from Rewamp-UI
    └── pages/NotFound.jsx ← the 404 page
```

---

## Documentation

| Document | Who it is for |
|---|---|
| [`PROJECT.md`](PROJECT.md) | Anyone changing the site: decisions, history and open items |
| [`IMAGES.md`](IMAGES.md) | The list of pictures to add |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot find module '...\vite\bin\vite.js'` | Run `npm install` first. Use `npm run dev`, not `npx vite`, when the folder path has an `&`. |
| A picture still shows the dashed box | Check the file is in `public/images/` and the name matches exactly, in lower case. |
| Gmail doesn't open after the countdown | The browser blocked the new tab. Click the Gmail button in the menu. |

---

## Roadmap

- [x] Sections, dock, search, email menu, themes
- [ ] Add the pictures listed in `IMAGES.md`
- [x] Link each project to its own repository
- [x] Front door with the Enter portfolio button
- [ ] Merge into `main` when it's ready to replace the live site

---

## Acknowledgements

- [Rewamp-UI](https://github.com/palakonweb/Rewamp-UI) for the glass orb switch, spotlight grid, text reveals, the sliding pill, the marquee, the photo stack and the call button
- [liquid-glass](https://github.com/bilalgursen/liquid-glass) for the look of the glass (the code here is its own, much smaller version)
- Design references: sites collected on [motionsites.ai](https://motionsites.ai/) and [bestdesignsonx.com](https://bestdesignsonx.com/)
- [Lucide](https://lucide.dev/) icons
- Fonts: Bricolage Grotesque, Geist, Geist Mono and Instrument Serif from Google Fonts

---

## License

No license chosen yet. All rights reserved. Please ask before reusing the content or design.
