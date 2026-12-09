<div align="center">

# saladi.dev v2

**The personal site of Akash Saladi, rebuilt as a profile page you scroll like X.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![three.js](https://img.shields.io/badge/three.js-0.178-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)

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

This branch (`redesign`) is a full rebuild of saladi.dev. The live site on `main` stays as it is until this one is ready.

The layout borrows from an X profile: a menu on the left, the profile in the middle, and a column of cards on the right. Phones get one column with a tab bar at the bottom.

- **Profile header:** banner with a 3D ring orb you can drag, a photo slot, name, bio and counts (EAPCET rank, certifications, patent).
- **Four tabs:** Posts (milestones since 2023), Projects (with a 3D card deck), Research (plus education), Certifications (each links to its proof).
- **Right column:** what I'm working on now, skills in a marquee you can drag to speed up, and contact links.
- **Search:** press `Ctrl K` (or `/`) to jump to any page, project, certificate or post.
- **Email menu:** Gmail, Outlook, copy the address, or the default mail app. Gmail opens in a new tab after 3 seconds if nothing is picked.
- **Two themes:** dark by default, light with a glass orb switch and a circular reveal.

Everything written on the site comes from `public/resume.pdf` and lives in one file, `src/data/profile.js`.

> **Bottom line:** the site works end to end, but the pictures are still placeholders until the files in `IMAGES.md` are added.

---

## How it works

```mermaid
flowchart LR
    A["src/data/profile.js"] --> B["Pages: Posts, Projects, Research, Certifications"]
    C["Rewamp-UI components"] --> B
    B --> D["Shell: side menu, centre column, right column"]
    D --> E["Vite build to dist/"]
    E --> F["Vercel"]
```

1. **Content:** `profile.js` holds every fact, link and picture name. Pages only read from it.
2. **Components:** the animated pieces in `src/components/rewamp/` are adapted from [Rewamp-UI](https://github.com/palakonweb/Rewamp-UI) to use the site's colours, work with a keyboard and respect reduced motion.
3. **Routes:** React Router serves `/`, `/projects`, `/research` and `/certifications`. Anything else shows the 404 page. `/resume` still opens the PDF.
4. **Build:** Vite bundles the app into `dist/`. three.js loads in its own chunk after the page appears.

---

## Quick start

### Prerequisites

- Node.js 20 or newer

### 1. Clone and switch to this branch

```bash
git clone https://github.com/akashsaladi/saladi.dev.git
cd saladi.dev
git checkout redesign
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

**Changing content:** edit `src/data/profile.js`. Posts are listed newest first, and the first one is pinned.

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
    ├── App.jsx            ← routes, search and email menu
    ├── components/        ← layout, header, search, email menu, image slots
    │   └── rewamp/        ← components adapted from Rewamp-UI
    └── pages/             ← the four tabs and the 404 page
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

- [x] Layout, tabs, search, email menu, themes
- [ ] Add the pictures listed in `IMAGES.md`
- [ ] Link each project to its own repository
- [ ] Merge into `main` when it's ready to replace the live site

---

## Acknowledgements

- [Rewamp-UI](https://github.com/palakonweb/Rewamp-UI) for the glass orb switch, ring orb, spotlight grid, text effects, pill tabs, marquee, call button and card deck
- [Lucide](https://lucide.dev/) icons
- Fonts: Bricolage Grotesque, Geist, Geist Mono and Instrument Serif from Google Fonts

---

## License

No license chosen yet. All rights reserved. Please ask before reusing the content or design.
