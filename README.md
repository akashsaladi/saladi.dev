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

This branch (`showcase`) is the second take on the v2 rebuild. `main` (the live site) and `redesign` (an X-style layout) stay as they are.

The design borrows the look of a vision model's output, since that is what Akash works on: thin detection boxes with corner brackets and a label with a confidence score sit around the main pictures. Each section fills about one screen.

- **Hero:** name in large type, one plain line on what he builds, three facts (patent, EAPCET rank, Java certification), and a small number plate reader: a scan line finds the plate, a box locks onto it and the characters are read out one by one, after his ANPR research.
- **Projects:** a large list. With a mouse, hovering a project floats its picture beside the cursor; on phones the picture sits under each project.
- **Research:** the TinyML pest detector as a small pipeline (camera, classifier, alert) with pulses running along it, then the ANPR and quantum work.
- **Milestones:** an airport-style split-flap board. The dates and labels flip into place once, the first time it is on screen. Event photos sit under it.
- **Certificates, skills, contact:** certificates link to their proof, skills run as large moving type (with a pause button), and the contact section sets the email address large.
- **Dock:** a floating menu at the bottom with a pill that follows the section on screen, search (`Ctrl K` or `/`) and the theme switch.

Everything written on the site comes from `public/resume.pdf` and lives in one file, `src/data/profile.js`.

> **Bottom line:** the page works end to end in dark and light, on phones and desktops, but the pictures are placeholders until the files in `IMAGES.md` are added.

---

## How it works

```mermaid
flowchart LR
    A["src/data/profile.js"] --> B["Sections: projects, research, milestones, certificates, skills, contact"]
    C["Rewamp-UI components"] --> B
    B --> D["One page: hero, sections, dock"]
    D --> E["Vite build to dist/"]
    E --> F["Vercel"]
```

1. **Content:** `profile.js` holds every fact, link and picture name. Sections only read from it.
2. **Components:** the animated pieces in `src/components/rewamp/` are adapted from [Rewamp-UI](https://github.com/palakonweb/Rewamp-UI) to use the site's colours, work with a keyboard and respect reduced motion.
3. **One page:** every section is on `/`. The old addresses `/projects`, `/research` and `/certifications` scroll to their section, anything else shows the 404 page, and `/resume` still opens the PDF.
4. **Build:** Vite bundles the app into `dist/`. Framer Motion, which runs the animations, loads in its own chunk.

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
├── index.html             ← page shell, share tags, theme picked before first paint
├── vercel.json            ← build settings, /resume rewrite, routes for the app
├── public/                ← files served as they are
│   ├── resume.pdf
│   ├── certifications/    ← certificate files and thumbnails
│   └── images/            ← your pictures go here
└── src/
    ├── data/profile.js    ← all the content
    ├── lib/theme.js       ← dark and light theme
    ├── App.jsx            ← the page, search, email menu, old-address jumps
    ├── sections/          ← hero, projects, research, milestones, certificates, skills, contact
    ├── components/        ← dock, detection box, split-flap board, search, email menu, image slots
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
- [ ] Link each project to its own repository
- [ ] Merge into `main` when it's ready to replace the live site

---

## Acknowledgements

- [Rewamp-UI](https://github.com/palakonweb/Rewamp-UI) for the glass orb switch, spotlight grid, text reveals, the sliding pill, the marquee and the call button
- Design references: sites collected on [motionsites.ai](https://motionsites.ai/) and [bestdesignsonx.com](https://bestdesignsonx.com/)
- [Lucide](https://lucide.dev/) icons
- Fonts: Bricolage Grotesque, Geist, Geist Mono and Instrument Serif from Google Fonts

---

## License

No license chosen yet. All rights reserved. Please ask before reusing the content or design.
