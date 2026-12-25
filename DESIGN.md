# Design of the portfolio

This covers `/portfolio` and `/projects`. The front page (`/`) has its own look and is not described here.

## The idea

Akash means sky. The portfolio is one day under one sky, filmed in a single take. You scroll, and the camera visits a real place for each project. Between places it looks up, the hour moves on, and it comes down somewhere else. That sky is the cut, so it never feels like a change of scene.

| Chapter | Hour | Place | Tells |
|---|---|---|---|
| `clouds` | 05:54 | Above the clouds at sunrise | Hello |
| `field` | 07:12 | A cotton leaf, close up | Pest detector |
| `road` | 10:30 | Cars waiting at a signal | Number plate reader |
| `desk` | 15:48 | A desk on a terrace | Job Desk |
| `quantum` | 18:06 | A quantum computer on an evening stage | Qiskit Fall Fest, quantum research |
| `night` | 19:36 to 00:00 | Real stars over the clouds | About, certificates, contact |

`/projects` is the index: every project by name, each with a small moving drawing. The four with a chapter link back to it and are not told again.

## Rules

1. **The place shows the work.** The detector really looks at a bug, Job Desk really stops at Submit. If a scene would fit another project just as well, it goes.
2. **Say it once.** Every project, role and event has one home.
3. **Words sit on the picture.** No cards or panels. A soft shade on the side of the words keeps them readable.
4. **Light comes from the hour.** Every scene takes its sun, colours and haze from `src/film/sky.js`.

## Type and colour

One family, **Mona Sans**, which has a width axis. Titles are wide (118%) and medium weight, like film titles. Text is normal width, 18px. The film is always lit by its own hour. The theme switch changes the projects page only: night blue `#0a0f1c`, or warm paper `#f1e9e1`.

## Glass

The bar and the buttons in the film are liquid glass, because there is always something moving behind them. The sun (later the moon) rides along the top edge of the bar and shows how far the day has gone.

## Adding or changing a chapter

A scene is one file in `src/film/scenes/`, listed in `src/film/chapters.js`. It returns `scene`, `camera`, `update({ t, hour, time, ... })`, `dispose()` and, if it can do something, `act(name)`. `t` runs from 0 to 1. The engine tilts the camera to and from the sky in the first and last 13%, moves the picture clear of the words, and handles loading, glow and film grain. Work on one chapter alone at `/dev/film.html?scene=field`, or freeze a moment with `&t=0.5`.

Everything is made in code. There are no downloaded models or textures.

## Speed and fallbacks

- The words load first, then the film. Each place is built while you pause, or when you get near it.
- Resolution follows the machine. If that is not enough, the glow and the lens in the bar go too.
- Phones get fewer leaves, cars and lights.
- With reduced motion, data saver or no WebGL 2, every chapter is a still picture (`public/images/film/`) with the same words beside it.

## Tried before

- A huge name on the horizon. It looked like a footer.
- Star trails with a photographer on a hill. Akash didn't like it.
- A calm page over a space video, with separate demos. Good, but not special enough, and the home page repeated the projects page.

## Credits

Star positions are from d3-celestial (BSD 3-Clause). The glass follows bilalgursen/liquid-glass (MIT) and the theme switch is from Rewamp UI. Notices are in `public/third-party.txt`.
