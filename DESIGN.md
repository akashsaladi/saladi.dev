# Design of the portfolio page

This covers `/portfolio`. The front page (`/`) has its own look and is not described here.

## The idea

Akash means sky. The page opens on the real sky over Amaravati, with someone on a hill photographing it, and ends with one small person under a galaxy. Between the two, the work stays on the ground: each piece is told once, with something you can try that shows what it really does.

Everything else follows from three rules:

1. **The sky needs a reason.** It appears at the start and the end only. No stars behind the text in between.
2. **A demo shows the work, not a trick.** Job Desk fills in a form and stops before Submit. The pest detector makes you find a pest. If a demo would fit any other project just as well, it goes.
3. **Say it once.** Projects told in full are only pointed to from the project list.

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

## Order of the page

Sky and name, Job Desk, events, research, all projects, the record (certificates, milestones, education, tools), contact.

## The first screen

Name, one sentence and a button at the top, sky behind all of it, hill and photographer at the bottom. The star trails fade out behind the text and turn around a point to its right.

An earlier version stood the name on the horizon, huge, with the text and links below it. It looked like a website footer, so it went. Keep the name at the top.

## Colour

Colour belongs to the content, so each part owns its ground.

| Part | Night | Daylight |
|---|---|---|
| Ground and text | `#080d18`, `#edf1f7` | `#eef2f4`, `#10202e` |
| Accent | `#ffc58a`, a warm star | `#a5480f` |
| Events | blue `#1549c4` in both themes | |
| Pest detector | leaf green, drawn | |
| Project list and record | pale plate `#e6ecef` | dark plate `#10202e` |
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

- The shutter opens once, 1.8 seconds, then nothing on the canvas moves until you use the slider.
- The form, the circuit and the plate reader each play once when they come on screen, then wait for a click.
- The Space Spiral is a full HD recording of the original scene (4 MB, less on phones). It loads when you get near and plays only while visible.
- With reduced motion everything shows its finished state and the video stays a still picture.

## The sky, exactly

`src/lib/sky.js` places 4,637 catalogue stars for latitude 16.46 N, longitude 80.51 E at the moment the page opened, looking north. In a stereographic projection each star's daily path is a true circle, so one trail is one arc. Phones and slower machines draw the brighter stars only.

## Words

First person, plain, no dashes, no claims without a source in `src/data/profile.js`. Demos say when they are drawings or examples.

## Credits

Space Spiral is by Palak Sharma, from backdrops.fun (MIT). Star positions are from d3-celestial (BSD 3-Clause). Notices are in `public/third-party.txt`.
