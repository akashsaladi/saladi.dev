# Design of the portfolio page

This covers `/portfolio`. The front page (`/`) has its own look and is not described here.

## The idea

Akash means sky. The page opens and closes with one small person under a sky full of stars. Between the two, the work stays on the ground: each piece is told once, with something you can try that shows what it really does.

Everything else follows from three rules:

1. **The sky needs a reason.** It appears at the start and the end only. No stars behind the text in between.
2. **A demo shows the work, not a trick.** Job Desk fills in a form and stops before Submit. The pest detector makes you find a pest. If a demo would fit any other project just as well, it goes.
3. **Say it once.** Every project, role and event has one home.

## What was wrong before

- Eight sections with the same heading at the same volume, so nothing led.
- Seven unrelated effects competing to be the idea.
- The Fall Fest was told four times and the number plate work three times, while the pest detector and the invoice maker were buried.
- Black, one neon accent, italic serif and small mono labels: a look many generated sites share.

## Directions tried

| Direction | Idea | Why it won or lost |
|---|---|---|
| **Long exposure** (chosen) | The true star field as star trails | Personal, true to a place, and calm once it has drawn |
| Small machine | The page as a tiny camera sees it | The best interaction, but it makes everything look like farm research. Kept for the pest detector |
| The index | Every project in one huge list | Quick to scan, but nothing leads. Kept, at a calmer size, for the project list |

## Two pages, nothing told twice

- **Main page (`/portfolio`)** is about Akash: hello, experience, education, events, certificates, tools, contact. It has one wide link to the projects page and no project descriptions.
- **Projects page (`/projects`)** is about the work: Job Desk, the pest detector, the number plate reader and the quantum result in full, each with something to try, then the other eight as a list with filters.

If something new needs a place, ask which page it belongs to and put it only there.

## The first screen

A plain hello, one sentence with the three things he does in bold, a button, then one living picture (Space Tidal). The words come first and are centred; nothing sits below the picture except a short caption.

Two earlier versions went: a huge name on the horizon, which looked like a footer, and star trails with a photographer on a hill, which Akash didn't like. The calm, personal tone is inspired by palakonweb.in.

## Colour

Colour belongs to the content, so each part owns its ground.

| Part | Night | Daylight |
|---|---|---|
| Ground and text | `#080d18`, `#edf1f7` | `#eef2f4`, `#10202e` |
| Accent | `#ffc58a`, a warm star | `#a5480f` |
| Events | blue `#1549c4` in both themes | |
| Pest detector | leaf green, drawn | |
| Certificates and the project list | pale plate `#e6ecef` | dark plate `#10202e` |
| Contact | black, Space Spiral, in both themes | |

Daylight is not an inverted page. It is the same photo as a glass negative: dark stars on a pale plate, the way observatories kept them.

## Type

One family, **Anek Telugu**. It sets Telugu and Latin and has a width axis, so headings are the condensed cut (75 to 78%) and text is the normal width. No second family, no italics for effect, no small capitals above headings. Text is 19px, never below 16px except for the scores under the plate.

## Shape and layout

- Square corners. The top bar and the round controls are the only rounded things.
- No cards. Things are grouped by space, and lines appear only in the project list.
- Neighbouring sections never share a layout: form on the right, circuit across the whole width, leaf edge to edge, plate on the left.

## Glass

The top bar is the one piece of liquid glass, because things really pass beneath it. It bends once for all colours, which costs a third of the usual three passes. Touch screens get a plain tint, and browsers without backdrop filters get frosted glass.

## Motion

- The form, the circuit and the plate reader each play once when they come on screen, then wait for a click.
- Space Tidal and Space Spiral are full HD recordings of the original scenes (3 to 4 MB, less on phones). They load when you get near and play only while visible.
- In daylight Space Tidal is shown as its own negative.
- With reduced motion everything shows its finished state and the video stays a still picture.

## Words

First person, plain, no dashes, no claims without a source in `src/data/profile.js`. Demos say when they are drawings or examples.

## Credits

Space Tidal and Space Spiral are by Palak Sharma, from backdrops.fun (MIT). Star positions on the 404 page are from d3-celestial (BSD 3-Clause). Notices are in `public/third-party.txt`.
